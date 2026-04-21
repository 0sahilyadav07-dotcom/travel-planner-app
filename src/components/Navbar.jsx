function Navbar() {
  return (
    <header className="navbar">
      <div className="container nav-content">
        <h2 className="logo">Travel Planner</h2>
        <nav>
          <ul className="nav-links">
            <li><a href="/">Home</a></li>
            <li><a href="#trip-form">Plan Trip</a></li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;