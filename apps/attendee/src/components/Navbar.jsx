import "./Navbar.css";

function Navbar() {
  return (
    <nav className="navbar">

      {/* Logo */}
      <div className="navbar-logo">
        <span className="logo-icon">✥</span>
        <span>Brand</span>
      </div>

      {/* Navigation Links */}
      <div className="navbar-links">
        <a href="#">Concerts</a>
        <a href="#">Sports</a>
        <a href="#">More</a>
      </div>

      {/* Authentication Buttons */}
     <div className="navbar-actions">
         <button className="language-btn">◎</button>
         <button className="signin-btn">Sign in</button>
         <button className="register-btn">Register</button>
     </div>

    </nav>
  );
}

export default Navbar;