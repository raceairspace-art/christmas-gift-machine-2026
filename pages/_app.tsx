import "@fontsource/great-vibes/latin-400.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-800.css";
import "../style.css";
import Head from "next/head";
export default function App({ Component, pageProps }: any) {
  return (
    <>
      <Head>
        <title>The Christmas Gift Machine 2026</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
