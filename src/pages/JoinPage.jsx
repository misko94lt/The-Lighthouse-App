// "Sei un tatuatore?": l'artista propone il suo studio, l'admin lo approva.
import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { isDemo } from "../lib/supabase";
import { getMyArtists } from "../lib/api";
import { useT } from "../lib/i18n";
import ArtistForm from "../components/ArtistForm";

export default function JoinPage() {
  const { user } = useAuth();
  const { t } = useT();
  const navigate = useNavigate();
  const [mine, setMine] = useState(null);

  useEffect(() => { if (user) getMyArtists(user.id).then(setMine).catch(() => setMine([])); }, [user]);

  const head = (
    <>
      <h1 className="display page-title">{t("joinTitle")}</h1>
      <p className="serif muted sub">{t("joinSub")}</p>
    </>
  );

  if (isDemo) return <>{head}<p className="muted">{t("joinDemo")}</p></>;
  if (!user) return <>{head}<p>{t("joinLogin")}</p><Link to="/login?next=/join" className="btn">{t("login")}</Link></>;
  if (mine === null) return <p className="muted">{t("loading")}</p>;
  if (mine.length > 0) return <Navigate to="/studio" replace />;

  return (
    <>
      {head}
      <ArtistForm mode="join" onCancel={() => navigate(-1)}
        onDone={() => navigate("/studio?new=1", { replace: true })} />
    </>
  );
}
