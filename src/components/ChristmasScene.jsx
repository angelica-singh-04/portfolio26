import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { christmasArt as art, joints, loadChristmasArt, STAR } from "../christmas/layout.js";
import { burst, playStory } from "../christmas/story.js";
import { christmasStory, useTheme } from "../theme.js";

const Art = ({ src, style, className = "" }) => (
  <img className={`xmas-art ${className}`} src={src} style={style} alt="" draggable="false" />
);

// Pieces far to the sides only fit on wider screens, so phones skip them.
const reach = (x) => (Math.abs(x) > 1080 ? "is-wide" : "");

// A tree in the dark, with the same tree in the light of the star on top.
const Tree = ({ x, dark, lit }) => (
  <>
    <Art {...dark} className={reach(x)} />
    <Art {...lit} className={`xmas-lit ${reach(x)}`} />
  </>
);

// A group of drawings that turns around one joint
const Joint = ({ at: [x, y], className = "", ...props }) => (
  <div {...props} className={`xmas-joint ${className}`} style={{ transformOrigin: `${x}% ${y}%` }} />
);

const Leg = ({ isFar }) => (
  <Joint at={joints.hip} className={`xmas-leg${isFar ? " is-far" : ""}`}>
    <Art {...art.elf.thigh} />
    <Joint at={joints.knee} className="xmas-shin"><Art {...art.elf.shin} /></Joint>
  </Joint>
);

const Elf = () => (
  <div className="xmas-mover xmas-elf" data-part="elf">
    <Leg isFar />
    <Joint at={joints.scarf} className="xmas-tail"><Art {...art.elf.tail} /></Joint>
    <Joint at={joints.shoulder} data-part="armFar"><Art {...art.elf.armFar} /></Joint>
    <Leg />
    <Art {...art.elf.body} />
    <Joint at={joints.neck} className="xmas-head"><Art {...art.elf.head} /></Joint>
    <Art {...art.elf.collar} />
    <Joint at={joints.shoulder} data-part="armNear"><Art {...art.elf.armNear} /></Joint>
  </div>
);

// Every group of tiny stars twinkles at its own pace
const pace = (index, base, step) => ({ "--time": `${base + (index % 5) * step}s`, "--delay": `${index * -1.7}s` });

function Scene() {
  const sceneRef = useRef(null);
  // The story plays when Christmas is switched on and when the page is loaded or
  // refreshed. Coming back from another page, the star is already on the tree.
  const [stage, setStage] = useState(() => {
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return christmasStory.isDue && !isStill ? "waiting" : "done";
  });
  const [isLit, setIsLit] = useState(stage === "done"); // the star shines on the trees
  const [isReady, setIsReady] = useState(false);
  const [isSeen, setIsSeen] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    christmasStory.isDue = false;
    loadChristmasArt().then(() => {
      if (isCurrent) setIsReady(true);
    });
    return () => { isCurrent = false; };
  }, []);

  // After a refresh halfway down the page, the elf waits until the scene is on screen.
  useEffect(() => {
    if (stage === "waiting" && isReady && isSeen) setStage("playing");
  }, [stage, isReady, isSeen]);

  useLayoutEffect(() => {
    if (stage !== "playing") return undefined;
    const story = playStory(sceneRef.current, () => setIsLit(true));
    story.finished.then(() => flushSync(() => setStage("done")), () => {});
    return story.cancel;
  }, [stage]);

  // Rest while the scene is out of sight. That starts when the header, which overlaps it,
  // sticks to the top of the screen and gets its backdrop back (see styles.css).
  useEffect(() => {
    const scene = sceneRef.current;
    const overlap = -parseFloat(getComputedStyle(scene.nextElementSibling).marginTop);
    const observer = new IntersectionObserver(([entry]) => {
      scene.classList.toggle("is-away", !entry.isIntersecting);
      if (entry.isIntersecting) setIsSeen(true);
    }, { rootMargin: `${-overlap}px 0px 0px` });
    observer.observe(scene);
    return () => observer.disconnect();
  }, []);

  // The layers drift a little with the mouse, the near ones more than the far ones.
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return undefined;
    const scene = sceneRef.current;
    const onMove = (event) => {
      if (event.pointerType !== "mouse" || scene.classList.contains("is-away")) return;
      scene.style.setProperty("--drift-x", (0.5 - event.clientX / window.innerWidth).toFixed(3));
      scene.style.setProperty("--drift-y", (0.5 - event.clientY / window.innerHeight).toFixed(3));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div className="xmas" data-stage={stage} data-lit={isLit} data-ready={isReady} ref={sceneRef} aria-hidden="true">
      <div className="xmas-forest">
        <div className="xmas-layer" style={{ "--depth": 9 }}>
          {art.backTrees.map((tree, index) => <Tree {...tree} key={index} />)}
        </div>
        <div className="xmas-layer" style={{ "--depth": 16 }}>
          <div className="xmas-main" data-part="tree"><Tree {...art.mainTree} /></div>
        </div>
        <div className="xmas-layer" style={{ "--depth": 26 }}>
          {art.frontTrees.map((tree, index) => <Tree {...tree} key={index} />)}
        </div>
      </div>
      <div className="xmas-layer" style={{ "--depth": 5 }}>
        {art.stars.map(({ src, style }, index) => (
          <Art className="xmas-stars" src={src} style={{ ...style, ...pace(index, 3.2, 1.1) }} key={src} />
        ))}
      </div>
      <div className="xmas-edges" />
      <div className="xmas-layer" style={{ "--depth": 16 }}>
        <div className="xmas-star-place" style={{ "--x": STAR.x, "--y": STAR.y }}>
          <div className="xmas-mover xmas-glow" data-part="glow"><i /></div>
          <div className="xmas-mover xmas-halo" data-part="halo"><Art {...art.halo} /></div>
          {stage !== "done" && <Elf />}
          <div
            className="xmas-mover xmas-star"
            data-part="star"
            onPointerEnter={() => { if (stage === "done") burst(sceneRef.current, 9); }}
          >
            <Art {...art.star} />
          </div>
        </div>
        <div data-part="lights" />
      </div>
    </div>
  );
}

// The illustration above the home page header, only in the Christmas theme.
export default function ChristmasScene() {
  return useTheme() === "christmas" ? <Scene /> : null;
}
