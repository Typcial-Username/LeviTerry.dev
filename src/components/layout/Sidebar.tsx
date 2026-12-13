"use client";
import { FilesIcon, SettingsIcon, MessagesSquare } from "lucide-react";

import styles from "../../styles/Sidebar.module.css";
import { useCallback, useEffect, useState } from "react";
// import { Tooltip } from "../ui/Tooltip";
// import { Dropdown } from "../Dropdown";
import { TextInput } from "../TextInput";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { OPEN_CONTACT_EVENT, useWorkbench } from "./Workbench";
// import { useReCaptcha } from "next-recaptcha-v3";

const Sidebar = () => {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [option, setOption] = useState("files");
  const { explorerOpen, toggleExplorer } = useWorkbench();

  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactStatus, setContactStatus] = useState<
    | { kind: "idle" | "sending" | "sent" }
    | { kind: "error"; message: string }
  >({ kind: "idle" });
  const [theme, setThemeState] = useState("dark");

  // const { executeRecaptcha } = useReCaptcha(process.env.RECAPTCHA_SITE_KEY);

  const onContactFormSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      // console.log({ key: process.env.RECAPTCHA_SITE_KEY });
      // const token = await executeRecaptcha('contact_form')

      const form = event.currentTarget;
      setContactStatus({ kind: "sending" });
      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data: {
              name: contactName,
              email: contactEmail,
              message: contactMessage,
            },
            // token
          }),
        });
        const body = (await res.json().catch(() => ({}))) as { message?: string };
        if (!res.ok) throw new Error(body.message ?? "Something went wrong.");
        form.reset();
        setContactName("");
        setContactEmail("");
        setContactMessage("");
        setContactStatus({ kind: "sent" });
      } catch (err) {
        setContactStatus({
          kind: "error",
          message: err instanceof Error ? err.message : "Something went wrong.",
        });
      }
    },
    [contactName, contactEmail, contactMessage /*executeRecaptcha*/]
  );

  useEffect(() => {
    // Get the default theme
    const defaultTheme = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;

    let selectedTheme: string = "dark";

    const localTheme = localStorage.getItem("theme");

    if (!localTheme) {
      selectedTheme = defaultTheme ? "dark" : "light";
    } else {
      selectedTheme = localTheme;
    }

    // Set the theme
    setTheme(selectedTheme);
    setThemeState(selectedTheme);

    // The terminal's "contact" command asks for the contact dialog.
    const openContact = () => setContactOpen(true);

    // Add event listeners
    window.addEventListener(OPEN_CONTACT_EVENT, openContact);

    // Cleanup event listeners on unmount
    return () => {
      window.removeEventListener(OPEN_CONTACT_EVENT, openContact);
    };
  }, []);

  return (
    <aside id={styles.sidebar}>
      <div className={styles.content}>
        <div className={styles.main_bar}>
          <ul className={styles.options}>
            {/* Files */}
            <li className={styles.item}>
              {/* <Tooltip text={"Files"}> */}
              <div id="files" className={styles.button}>
                <button
                  className={styles.button}
                  onClick={toggleExplorer}
                  aria-label="Toggle explorer"
                  aria-controls="explorer"
                  aria-expanded={explorerOpen}
                  title="Explorer (Ctrl+B)"
                >
                  <FilesIcon size={32} />
                </button>
                {/* </Tooltip> */}
              </div>
            </li>

            {/* Search */}
            {/*}
            <li className={styles.item}>
              {/* <Tooltip text={"Search"}> *}
              <a
                id="search"
                className={styles.button}
                onClick={() => {
                  selectMenu("search");
                  setOption("search");
                }}
                aria-label="Search"
              >
                <FontAwesomeIcon icon={faSearch} />
              </a>
              {/* </Tooltip> *}
            </li>
            */}

            {/* Docs */}
            {/* <li className={styles.item}>
              <a
                id="docs"
                className={styles.button}
                onClick={() => {
                  selectMenu("docs");
                  setOption("docs");
                }}
                title="Documents"
              >
                <FontAwesomeIcon icon={faBook} />
              </a>
            </li> */}

            {/* Contact */}
            <li className={styles.item}>
              {/* <Tooltip text={"Documents"}> */}
              <button
                id="open-contact-modal"
                className={styles.button}
                onClick={() => {
                  setContactOpen(!contactOpen);
                }}
                title="Contact"
              >
                <MessagesSquare size={32} />
              </button>
              {/* </Tooltip> */}
            </li>
          </ul>
        </div>

        <div className={styles.settings}>
          {/* Socials */}
          <ul className={`${styles.options}`}>
            {/* <li>
              <a
                className={styles.button}
                title="Socials"
                onClick={() => {
                  selectMenu("socials");
                  setOption("socials");
                }}
              >
                <FontAwesomeIcon icon={faCircleUser} />
              </a>
            </li> */}

            <li>
              {/* <Tooltip text={"Settings"}> */}
              <button
                className={`${styles.button} `}
                onClick={() => {
                  setSettingsOpen(!settingsOpen);
                }}
                title="Settings"
              >
                <SettingsIcon size={32} />
              </button>
              {/* </Tooltip> */}
            </li>
          </ul>
        </div>
      </div>

      {/* Contact Modal */}
      <Dialog
        open={contactOpen}
        onOpenChange={(open) => {
          setContactOpen(open);
          if (!open && contactStatus.kind !== "sending") setContactStatus({ kind: "idle" });
        }}
      >
        <DialogContent className={`${styles.dialog} ${styles.dialogWide}`}>
          <DialogTitle className={styles.modalHeader}>Contact Me</DialogTitle>

          {/* Contact Form */}
          <form
            className={`${styles.dialogBody} ${styles.contactForm}`}
            id="contact-form"
            onSubmit={onContactFormSubmit}
          >
            {/* Name Input */}
            <div className={styles.formGroup}>
              <label htmlFor="contact-name">Name</label>
              <TextInput
                id="contact-name"
                type="text"
                name="name"
                placeholder="Your name"
                autoComplete="name"
                required
                onChange={(e) =>
                  setContactName((e.target as HTMLInputElement).value)
                }
              />
            </div>

            {/* Email Input */}
            <div className={styles.formGroup}>
              <label htmlFor="contact-email">Email</label>
              <TextInput
                id="contact-email"
                type="email"
                name="email"
                placeholder="you@yourdomain.com"
                autoComplete="email"
                required
                onChange={(e) =>
                  setContactEmail((e.target as HTMLInputElement).value)
                }
              />
            </div>

            {/* Message Input */}
            <div className={styles.formGroup}>
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                className={styles.textarea}
                name="message"
                placeholder="Your message here..."
                rows={5}
                required
                onChange={(e) =>
                  setContactMessage((e.target as HTMLTextAreaElement).value)
                }
              />
            </div>

            {contactStatus.kind === "sent" && (
              <p className={styles.formStatus} role="status">
                Thanks! Your message is on its way.
              </p>
            )}
            {contactStatus.kind === "error" && (
              <p className={`${styles.formStatus} ${styles.formError}`} role="alert">
                {contactStatus.message}
              </p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className={styles.submitButton}
              disabled={contactStatus.kind === "sending"}
            >
              {contactStatus.kind === "sending" ? "Sending…" : "Send Message"}
            </button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Settings Modal*/}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className={styles.dialog}>
          <DialogTitle className={styles.modalHeader}>Settings</DialogTitle>

          {/* Settings Form */}
          <form
            className={`${styles.dialogBody} ${styles.settingsForm}`}
            onSubmit={(e) => e.preventDefault()}
          >
            <div className={styles.formGroup}>
              <label htmlFor="theme">Theme</label>
              <select
                name="theme"
                id="theme"
                className={styles.select}
                value={theme}
                onChange={(e) => {
                  setTheme(e.target.value);
                  setThemeState(e.target.value);
                }}
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="blue">Blue</option>
              </select>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </aside>
  );
};

const selectMenu = (btn: string) => {
  // Get the button
  const button = document.getElementById(btn) as HTMLButtonElement;
  // Add the selected class to the button
  button?.classList.add(`${styles.selected}`);
  // List of all the buttons in the element
  const allButtons = ["files", "docs", "socials"];

  // Loop through all the buttons
  for (let i = 0; i < allButtons.length; i++) {
    // If the button is not the selected button
    if (allButtons[i] != btn) {
      // Remove the selected class from the button
      document
        .getElementById(allButtons[i])
        ?.classList.remove(`${styles.selected}`);
    }
  }
};

const setTheme = (theme: string) => {
  // Change the theme of the document
  document.documentElement.className = theme;

  // Save the theme to localStorage
  localStorage.setItem("theme", theme);
};

export default Sidebar;
