import SiteNav from "@/components/SiteNav";

/**
 * Top of every page. The <header> only reserves the space (--nav-full-h);
 * the nav itself is fixed and hides on scroll. Styles: src/styles/home.css
 */
export default function WorkHeader() {
  return (
    <header className="home__top">
      <SiteNav />
    </header>
  );
}
