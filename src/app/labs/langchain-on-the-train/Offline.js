import { useEffect, useState } from "react";
import s from "./train.module.scss";

const path = "/labs/langchain-on-the-train/";
const prefix = "train-lab-";
const registration = async () => {
  const reg = await navigator.serviceWorker.getRegistration(path);
  return reg?.scope === new URL(path, location.origin).href ? reg : null;
};
async function checkCopy(reg) {
  if (!reg?.active) return false;
  const channel = new MessageChannel();
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), 5000);
    channel.port1.onmessage = (e) => {
      clearTimeout(timer);
      resolve(e.data === true);
    };
    reg.active.postMessage("check", [channel.port2]);
  });
}
async function install() {
  let reg = await registration();
  if (reg?.active && (await checkCopy(reg))) {
    await reg.update();
  } else {
    if (reg?.active) await reg.unregister();
    reg = await navigator.serviceWorker.register(path + "worker.js", {
      scope: path,
      updateViaCache: "none",
    });
  }
  const worker = reg.installing || reg.waiting;
  if (worker)
    await new Promise((resolve, reject) => {
      const inspect = () => {
        if (worker.state === "activated") resolve();
        if (worker.state === "redundant")
          reject(new Error("Incomplete download"));
      };
      worker.addEventListener("statechange", inspect);
      inspect();
    });
  if (!(await checkCopy(reg))) throw new Error("Missing files");
}
export function Offline() {
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    let stale = false;
    registration()
      .then(checkCopy)
      .then((ok) => {
        if (!stale) setSaved(ok);
      })
      .catch(() =>
        setNotice("Offline storage is unavailable. Save the PDF instead."),
      );
    return () => {
      stale = true;
    };
  }, []);
  async function change(remove) {
    setBusy(true);
    setNotice("");
    try {
      if (remove) {
        const reg = await registration();
        await reg?.unregister();
        for (const name of await caches.keys())
          if (name.startsWith(prefix)) await caches.delete(name);
        setNotice("Offline copy removed. Your progress is unchanged.");
      } else await install();
      setSaved(!remove);
    } catch {
      setNotice(
        remove
          ? "Could not remove the copy. Try again."
          : "Download failed. Reconnect and retry or save the PDF.",
      );
      setSaved(
        await registration()
          .then(checkCopy)
          .catch(() => false),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={s.travel} aria-label="Offline access">
      <p>
        <strong>Travelling?</strong> Save the lessons while connected. Bookmark
        this page in the same browser. Keep the PDF in Files as a backup.
      </p>
      <div className={s.buttons}>
        <button disabled={busy} onClick={() => change(false)}>
          {saved
            ? "Update offline copy"
            : notice.startsWith("Download failed")
              ? "Retry offline download"
              : "Save for offline use"}
        </button>
        {saved && (
          <button disabled={busy} onClick={() => change(true)}>
            Remove offline copy
          </button>
        )}
        <a href={path + "course.pdf"} download="LangChain-on-the-train.pdf">
          Download course PDF
        </a>
      </div>
      <div role="status">
        {busy ? (
          "Checking the files…"
        ) : (
          <>
            {saved && "Ready offline on this device. "}
            {notice}
          </>
        )}
      </div>
    </section>
  );
}
