import { Link, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../state";
import { SearchIcon, BookmarkIcon } from "./Icons";

export function Header() {
  const { query, setQuery, savedCount } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="brand" aria-label="回到首页">
          <span className="brand-mark">微</span>
          <span className="brand-text">
            微知
            <em>只刷有营养的知识</em>
          </span>
        </Link>

        <div className="search">
          <SearchIcon />
          <input
            type="search"
            value={query}
            placeholder="搜索：VAE、注意力、KL 散度…"
            onChange={(e) => {
              setQuery(e.target.value);
              if (location.pathname !== "/") navigate("/");
            }}
            onFocus={() => {
              if (location.pathname !== "/") navigate("/");
            }}
          />
        </div>

        <Link
          to="/saved"
          className={`saved-link ${location.pathname === "/saved" ? "active" : ""}`}
        >
          <BookmarkIcon filled={location.pathname === "/saved"} size={18} />
          <span>收藏</span>
          {savedCount > 0 && <b className="badge">{savedCount}</b>}
        </Link>
      </div>
    </header>
  );
}
