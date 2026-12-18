// Logo: la T gotica + scritta THE LIGHTHOUSE.
export default function Logo({ height = 34, text = true, size = "1.35rem" }) {
  return (
    <span className="logo-wrap">
      <img src="/logo.png" alt="" className="logo-img" style={{ height }} />
      {text && <span className="logo-text" style={{ fontSize: size }}>The Lighthouse</span>}
    </span>
  );
}
