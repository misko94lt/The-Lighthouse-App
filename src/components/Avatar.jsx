export default function Avatar({ url, name = "", size = 64 }) {
  const style = { width: size, height: size };
  if (url) return <img className="avatar" src={url} alt={name} style={style} />;
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return <div className="avatar avatar-empty" style={{ ...style, fontSize: size / 2.8 }}>{initials}</div>;
}
