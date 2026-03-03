import { X, LogOut, Lock, HelpCircle, Info, LifeBuoy } from "lucide-react";
import { useNavigate } from "react-router-dom";

type Props = {
  open: boolean;
  onClose: () => void;
  onLogoutClick: () => void;
};

export default function MenuDrawer({ open, onClose, onLogoutClick }: Props) {
  const navigate = useNavigate();

  const Item = ({
    label,
    path,
    icon: Icon,
  }: {
    label: string;
    path: string;
    icon: any;
  }) => (
    <button
      onClick={() => {
        onClose();
        navigate(path);
      }}
      className="
        flex items-center gap-3
        w-full text-left px-5 py-3
        hover:bg-gray-100
        active:scale-[0.98]
        transition rounded-lg
      "
    >
      <Icon size={18} className="text-gray-500" />
      <span className="text-gray-700 font-medium">{label}</span>
    </button>
  );

  return (
    <div
      className={`fixed inset-0 z-50 transition ${
        open ? "visible" : "invisible"
      }`}
    >
      {/* BACKDROP */}
      <div
        onClick={onClose}
        className={`
          absolute inset-0 
          bg-black/40 backdrop-blur-sm
          transition-opacity duration-300
          ${open ? "opacity-100" : "opacity-0"}
        `}
      />

      {/* DRAWER */}
      <aside
        className={`
          absolute right-0 top-0 h-full w-72
          bg-white shadow-2xl
          transform transition-transform duration-300 ease-out
          ${open ? "translate-x-0" : "translate-x-full"}
        `}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between px-5 h-16 border-b bg-linear-to-r from-pink-50 to-rose-50">
          <h3 className="font-bold text-lg text-pink-600">Menu</h3>

          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/70 active:scale-90 transition"
          >
            <X size={20} className="text-gray-600" />
          </button>
        </div>

        {/* CONTENT */}
        <div className="flex flex-col p-3 gap-1">
          <Item label="Change Password" path="/change-password" icon={Lock} />
          <Item label="FAQ" path="/faq" icon={HelpCircle} />
          <Item label="About Us" path="/about" icon={Info} />
          <Item label="Support" path="/support" icon={LifeBuoy} />

          {/* Divider */}
          <div className="my-3 border-t" />

          {/* LOGOUT */}
          <button
            onClick={() => {
              onClose();
              onLogoutClick();
            }}
            className="
              flex items-center gap-3
              px-5 py-3
              text-red-600 font-semibold
              hover:bg-red-50
              active:scale-[0.98]
              transition rounded-lg
            "
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>

        {/* FOOTER */}
        <div className="absolute bottom-4 w-full text-center text-xs text-gray-400">
          Made with ❤️ for secret lovers
        </div>
      </aside>
    </div>
  );
}


export function MenuDrawerX({ open, onClose, onLogoutClick }: Props) {
  const navigate = useNavigate();

  const Item = ({ label, path }: { label: string; path: string }) => (
    <button
      onClick={() => {
        onClose();
        navigate(path);
      }}
      className="w-full text-left px-5 py-3 hover:bg-gray-100 transition"
    >
      {label}
    </button>
  );

  return (
    <div
      className={`fixed inset-0 z-50 transition ${
        open ? "visible" : "invisible"
      }`}
    >
      {/* BACKDROP */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/40 transition ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* DRAWER */}
      <div
        className={`absolute right-0 top-0 h-full w-72 bg-white shadow-xl transform transition ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between px-5 h-14 border-b">
          <h3 className="font-semibold">Menu</h3>
          <button onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* ITEMS */}
        <div className="flex flex-col">
          <Item label="Change Password" path="/change-password" />
          <Item label="FAQ" path="/faq" />
          <Item label="About Us" path="/about" />
          <Item label="Support" path="/support" />

          {/* LOGOUT */}
          <button
            onClick={() => {
              onClose();
              onLogoutClick();
            }}
            className="flex items-center gap-2 px-5 py-3 text-red-600 hover:bg-red-50 mt-4"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </div>
    </div>
  );
}