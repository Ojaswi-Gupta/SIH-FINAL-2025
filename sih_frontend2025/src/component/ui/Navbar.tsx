// src/components/Navbar.tsx
import Link from 'next/link';
import Image from 'next/image';
import styles from './Navbar.module.css';

export default function Navbar() {
  return (
    <nav className={styles.navbar}>
      <div className={styles.logoContainer}>
        <Image 
          src="/images/6d3683a179e9ac2037e01f56de04ca35.png" /* Fixed path typo */
          alt="Magnolia Logo" 
          width={60} 
          height={60} 
          style={{ borderRadius: '80px' }} /* This line rounds the corners */
        />
        <span className={styles.logoText}><b>VILTRUM</b></span>
      </div>
      <ul className={styles.navLinks}>
        <li><Link href="/">HOME</Link></li>
        {/* <li><Link href="/about">ABOUT</Link></li>
        <li><Link href="/shop">SHOP</Link></li>
        <li><Link href="/blog">BLOG</Link></li>
        <li><Link href="/gallery">GALLERY</Link></li>
        <li><Link href="/contacts">CONTACTS</Link></li> */}
      </ul>
      <button className={styles.contactButton}>GET IN TOUCH</button>
    </nav>
  );
}