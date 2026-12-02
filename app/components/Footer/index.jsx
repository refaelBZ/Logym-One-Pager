import Link from "next/link";
import styles from "./style.module.scss";

const links = [
  { href: "/blog", label: "Blog" },
  { href: "/tools", label: "Tools" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/cookies", label: "Cookies" },
  { href: "/health", label: "Health Disclaimer" },
  { href: "/accessibility", label: "Accessibility" },
  { href: "/contact", label: "Contact" },
  { href: "/image-license", label: "Image license" },
  { href: "/blog/rss.xml", label: "RSS" },
];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.copyright}>
        © {new Date().getFullYear()} Logym. All rights reserved.
      </div>
      <nav aria-label="Footer">
        <ul className={styles.links}>
          {links.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className={styles.link}>{item.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </footer>
  );
}
