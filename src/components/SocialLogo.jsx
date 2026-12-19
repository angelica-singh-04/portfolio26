// Artwork for the social tiles at the top of the homepage.
// Each square viewBox fills its tile; `background` is the tile color.
export const socialLogos = {
  medium: {
    background: "#000",
    color: "#fff",
    viewBox: "-12 5 400 400",
    art: (
      <>
        <circle cx="134" cy="205" r="70" />
        <ellipse cx="245.5" cy="205" rx="35" ry="66" />
        <ellipse cx="299.5" cy="205" rx="12.5" ry="59.5" />
      </>
    ),
  },
  behance: {
    background: "#1D63F8",
    color: "#fff",
    viewBox: "0 0 512 512",
    art: (
      <path
        fillRule="evenodd"
        d="M128 175H208C240 175 256 190 256 216 256 232 248 243 233 247 252 251 261 265 261 285 261 316 240 334 208 334H128ZM164 203V238H204C216 238 222 231 222 220 222 209 216 203 207 203ZM164 264V305H206C220 305 227 298 227 285 227 272 220 264 206 264ZM294 184H360V204H294ZM384 284H301C302 303 312 312 330 312 344 312 353 306 356 294H383C380 322 361 337 328 337 290 337 267 314 267 276 267 238 291 215 328 215 366 215 386 240 384 284ZM301 263H353C351 247 343 239 328 239 312 239 303 248 301 263Z"
      />
    ),
  },
  x: {
    background: "#000",
    color: "#fff",
    viewBox: "-90 -90 920 920",
    art: (
      <path
        fillRule="evenodd"
        d="M163 157H285L393 314 527 157H562L409 337 577 582H455L341 416 198 582H163L325 393ZM216 185 470 554H525L271 185Z"
      />
    ),
  },
  linkedin: {
    background: "#0079C0",
    color: "#fff",
    viewBox: "0 0 512 512",
    art: (
      <>
        <circle cx="159" cy="159" r="31" />
        <path d="M132 213H186V384H132ZM219 213H270V237C280 219 297 209 320 209 366 209 384 236 384 288V384H331V298C331 270 323 255 303 255 282 255 272 270 272 298V384H219Z" />
      </>
    ),
  },
  resume: {
    background: "#FF7037",
    color: "#fff",
    viewBox: "0 0 400 400",
    art: (
      <path d="M192 173H164C161 159 152 151 138 151 119 151 108 166 108 191 108 216 119 232 138 232 152 232 162 224 165 210H193C190 238 169 255 138 255 103 255 80 230 80 191 80 152 103 127 138 127 168 127 189 144 192 173ZM204 129H235L264 223 293 129H324L281 253H247ZM72 278H328V296H72Z" />
    ),
  },
};

export default function SocialLogo({ id }) {
  const { viewBox, art } = socialLogos[id];
  return (
    <svg className="hero-social-logo" viewBox={viewBox} fill="currentColor" aria-hidden="true">
      {art}
    </svg>
  );
}
