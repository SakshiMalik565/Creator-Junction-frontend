import Navbar from "./Navbar";

const Layout = ({ children }) => {
  return (
    <div className="app-shell">
      <Navbar />
      <div className="app-inner">
        {children}
      </div>
    </div>
  );
};

export default Layout;