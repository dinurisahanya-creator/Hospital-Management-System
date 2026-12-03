import { Link } from "react-router-dom";
import PageHeader from "../components/common/PageHeader.jsx";

export default function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" subtitle="The page you opened does not exist." />
      <Link to="/">Back to the dashboard</Link>
    </>
  );
}
