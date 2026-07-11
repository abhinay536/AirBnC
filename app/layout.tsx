import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "./components/navbar/Navbar";
import LoginModal from "./components/modals/LoginModal";
import SignupModal from "./components/modals/SignupModal";
import SearchModal from "./components/modals/SearchModal";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AirBnC",
  description: "Airbnb clone built with Next.js and FastAPI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Navbar />
          <div className="pt-32">
            {children}
          </div>
          <Toaster position="bottom-right" />
          <LoginModal />
          <SignupModal />
          <SearchModal />
      </body>
    </html>
  );
}
