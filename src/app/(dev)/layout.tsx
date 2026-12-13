import HelpBar from "../../components/layout/HelpBar";
import { Terminal } from "../../components/layout/Terminal";
import Header from "../../components/layout/Header";
import Sidebar from "../../components/layout/Sidebar";
import Explorer from "../../components/layout/Explorer";
import { Workbench } from "../../components/layout/Workbench";

import "@fortawesome/fontawesome-svg-core/styles.css";
import "../../styles/globals.css";
import { Inter } from "next/font/google";
import { cn } from "../../lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

type LayoutProps = {
  children: React.ReactNode;
};

export default function RootLayout({ children }: LayoutProps) {
  return (
    <html lang="en" className={cn("font-sans", inter.variable)}>
      <body>
        <Workbench>
          <div className="helpbar">
            <HelpBar />
          </div>

          <div className="header">
            <Header />
          </div>

          <div className="sidebar">
            <Sidebar />
          </div>

          <div className="explorer">
            <Explorer />
          </div>

          <main className="main-content">{children}</main>

          <Terminal />
        </Workbench>
      </body>
    </html>
  );
}
