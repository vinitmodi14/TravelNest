export default function Footer() {
  return (
    <footer>
      <div className="f-info">
        <div className="left">
          <div className="copyr">&copy; 2026 TravelNest, Inc.</div>
          <div className="f-info-links">
            <a href="#privacy" onClick={(e) => e.preventDefault()} className="f-info-link">
              Privacy
            </a>
            <a href="#terms" onClick={(e) => e.preventDefault()} className="f-info-link">
              Terms
            </a>
            <a href="#company" onClick={(e) => e.preventDefault()} className="f-info-link">
              Company details
            </a>
          </div>
        </div>

        <div className="f-info-socials">
          <a href="#facebook" onClick={(e) => e.preventDefault()} aria-label="Facebook">
            <i className="fa-brands fa-facebook"></i>
          </a>
          <a href="#twitter" onClick={(e) => e.preventDefault()} aria-label="X Twitter">
            <i className="fa-brands fa-x-twitter"></i>
          </a>
          <a href="#instagram" onClick={(e) => e.preventDefault()} aria-label="Instagram">
            <i className="fa-brands fa-instagram"></i>
          </a>
        </div>
      </div>
    </footer>
  );
}
