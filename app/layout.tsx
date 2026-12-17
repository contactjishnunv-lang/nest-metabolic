import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Footer, MobileStickyCTA } from "@/components/site-components";
import { Header } from "@/components/header";
import { KynLauncher } from "@/components/know-your-numbers/kyn-launcher";

const inter=Inter({subsets:["latin"],variable:"--font-body"});
const jakarta=Plus_Jakarta_Sans({subsets:["latin"],variable:"--font-heading"});
const mono=JetBrains_Mono({subsets:["latin"],variable:"--font-mono"});
export const metadata: Metadata={applicationName:"ObeNext",title:{default:"ObeNext | Clinically guided metabolic care",template:"%s | ObeNext"},description:"A protected, clinician-guided approach to metabolic health in India.",icons:{icon:"/favicon.svg"}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body className={`${inter.variable} ${jakarta.variable} ${mono.variable}`}><a className="skip-link" href="#main">Skip to content</a><KynLauncher/><Header/><main id="main">{children}</main><Footer/><MobileStickyCTA/></body></html>}
