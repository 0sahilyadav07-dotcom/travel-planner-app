function Hero() {
  return (
    <section className="hero premium-hero">
      <div className="hero-bg-blur hero-bg-blur-one" />
      <div className="hero-bg-blur hero-bg-blur-two" />
      <div className="hero-bg-grid" />

      {/*
      Later, when you download a real video, uncomment this:

      <video className="hero-video" autoPlay muted loop playsInline preload="metadata">
        <source src="/travel-video.mp4" type="video/mp4" />
      </video>
      */}

      <div className="hero-video-overlay" />

      <div className="container hero-content premium-hero-content">
        <div className="hero-text premium-hero-text">
          <p className="hero-tag">Smart Travel Planning</p>
          <h1>Plan Premium Trips With Beautiful Travel Experiences</h1>
          <p className="hero-desc">
            Organize destinations, track budgets, manage activities, and build
            day-wise itineraries in one modern travel planner.
          </p>

          <div className="hero-actions">
            <a href="#trip-form" className="hero-btn">
              Start Planning
            </a>
            <a href="#my-trips" className="hero-outline-btn">
              Explore Trips
            </a>
          </div>

          <div className="hero-mini-stats">
            <div className="hero-mini-stat">
              <strong>Luxury</strong>
              <span>UI Experience</span>
            </div>
            <div className="hero-mini-stat">
              <strong>Smart</strong>
              <span>Budget Control</span>
            </div>
            <div className="hero-mini-stat">
              <strong>Daily</strong>
              <span>Trip Itinerary</span>
            </div>
          </div>
        </div>

        <div className="hero-visuals">
          <div className="hero-floating-card floating-card-one">
            <img
              src="https://picsum.photos/id/1018/600/800"
              alt="Travel destination"
            />
            <div className="floating-card-content">
              <h4>Beach Escape</h4>
              <p>Relaxed coastal planning</p>
            </div>
          </div>

          <div className="hero-floating-card floating-card-two">
            <img
              src="https://picsum.photos/id/1015/600/800"
              alt="Mountain travel"
            />
            <div className="floating-card-content">
              <h4>Mountain Stay</h4>
              <p>Adventure and scenic routes</p>
            </div>
          </div>

          <div className="hero-floating-card floating-card-three">
            <img
              src="https://picsum.photos/id/1011/600/800"
              alt="City travel"
            />
            <div className="floating-card-content">
              <h4>City Explorer</h4>
              <p>Food, hotels, and local spots</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;