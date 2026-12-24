import { ArrowLeft, Boxes, LogOut } from "lucide-react";
import { Link } from "react-router-dom";

export default function PageHeader({ onSignOut, back = false }) {
  return (
    <header className="topbar">
      <Link className="brand" to="/" aria-label="Product Desk home">
        <span className="brand__mark"><Boxes size={20} /></span>
        <span>Product<span className="brand__accent">Desk</span></span>
      </Link>
      <div className="topbar__right">
        {back && <Link className="header-back" to="/"><ArrowLeft size={16} /> <span>All products</span></Link>}
        <span className="topbar__workspace"><span className="status-dot" /> Workspace</span>
        {onSignOut && <button className="icon-button signout-button" onClick={onSignOut} aria-label="Sign out" title="Sign out"><LogOut size={17} /></button>}
      </div>
    </header>
  );
}
