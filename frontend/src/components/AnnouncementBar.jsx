import { useStoreConfig } from "../storeConfig";
import "../Style/AnnouncementBar.css";

// Strip of text above the navbar: Admin → Settings → Announcement, or the
// prepaid offer banner while that campaign is running.
export default function AnnouncementBar() {
  const config = useStoreConfig();
  const text = config?.site?.announcement || config?.campaign?.banner || "";
  if (!text) return null;
  return (
    <div className="announcement-bar" role="note">
      {text}
    </div>
  );
}
