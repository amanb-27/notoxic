import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

type Props = {
  title: string;
};

// Sticky Navbar
export default function Navbar({ title }: Props) {
  const navigate = useNavigate();

  return (
    <div className="sticky top-0 z-50 w-full h-14 flex items-center justify-center border-b bg-white/90 backdrop-blur-md">
      {/* BACK BUTTON */}
      <button
        onClick={() => navigate(-1)}
        className="absolute left-4 text-gray-700 hover:text-black transition"
      >
        <ArrowLeft size={22} />
      </button>

      {/* TITLE */}
      <h1 className="font-semibold text-lg text-gray-800">{title}</h1>
    </div>
  );
}

/*
// Animated Sticky Navbar (Scroll Aware)
export default function Navbar({ title }: Props) {
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      className={`
        sticky top-0 z-50 w-full flex items-center justify-center
        border-b backdrop-blur-md transition-all duration-300
        ${scrolled ? "h-12 bg-white/80 shadow-md" : "h-16 bg-white/95"}
      `}
    >
      Back
      <button
        onClick={() => navigate(-1)}
        className="absolute left-4 text-gray-700 hover:text-black transition"
      >
        <ArrowLeft size={22} />
      </button>

      Title
      <h1
        className={`
          font-semibold transition-all duration-300
          ${scrolled ? "text-base" : "text-lg"}
        `}
      >
        {title}
      </h1>
    </div>
  );
}
*/

/*
export default function Navbar({ title }: Props) {
  const navigate = useNavigate();

  return (
    <div className="w-full h-14 flex items-center justify-center border-b bg-white relative">
      // BACK BUTTON
      <button
        onClick={() => navigate(-1)}
        className="absolute left-4 text-gray-700 hover:text-black"
      >
        <ArrowLeft size={22} />
      </button>

      // TITLE
      <h1 className="font-semibold text-lg">{title}</h1>
    </div>
  );
}
*/
