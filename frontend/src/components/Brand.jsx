import { Link } from "react-router";
import Ghost from "./fx/Ghost";

const Brand = ({ size = 30, className = "" }) => (
  <Link to="/" className={`group flex items-center gap-2 ${className}`} aria-label="Ping Mee home">
    <span className="transition-transform duration-500 ease-pop group-hover:-rotate-12 group-hover:scale-110">
      <Ghost size={size} float={false} />
    </span>
    <span className="font-brand text-xl font-bold tracking-tight">
      Ping<span className="text-primary"> Mee</span>
    </span>
  </Link>
);

export default Brand;
