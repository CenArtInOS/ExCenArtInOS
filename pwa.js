
/* =========================================
   ExCenArtInOS - PWA installation controller
========================================= */

"use strict";

let deferredInstallPrompt = null;

const installButton = document.getElementById("install-button");

/* Check whether ExCenArtInOS is already installed */
function isAppInstalled() {

    return window.matchMedia("(display-mode: standalone)").matches ||
           window.navigator.standalone === true;

}

/* Update installation button */
function updateInstallButton() {

    if (!installButton) return;

    if (isAppInstalled()) {

        installButton.textContent = "Installed";
        installButton.disabled = true;
        installButton.setAttribute("aria-label", "ExCenArtInOS is installed");

    } else {

        installButton.textContent = "Install";
        installButton.disabled = false;

    }

}

/* Register the service worker */
async function registerExOSServiceWorker() {

    if (!("serviceWorker" in navigator)) {
        console.warn("Service workers are not supported.");
        return;
    }

    try {

        const registration = await navigator.serviceWorker.register(
            "./service-worker.js",
            { scope: "./" }
        );

        console.log(
            "ExCenArtInOS service worker registered:",
            registration.scope
        );

    } catch (error) {

        console.error(
            "Service worker registration failed:",
            error
        );

    }

}

/* Capture the browser installation prompt */
window.addEventListener("beforeinstallprompt", event => {

    event.preventDefault();

    deferredInstallPrompt = event;

    updateInstallButton();

});

/* Handle installation button */
if (installButton) {

    installButton.addEventListener("click", async () => {

        if (isAppInstalled()) {
            updateInstallButton();
            return;
        }

        /* Use the browser's native installation prompt */
        if (deferredInstallPrompt) {

            const promptEvent = deferredInstallPrompt;

            deferredInstallPrompt = null;

            await promptEvent.prompt();

            const result = await promptEvent.userChoice;

            if (result.outcome === "accepted") {

                installButton.textContent = "Installing...";

            } else {

                installButton.textContent = "Install";

            }

            return;

        }

        /*
           If the browser has no install prompt,
           show manual installation instructions.
        */

        if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {

            alert(
                "To install ExCenArtInOS:\n\n" +
                "1. Open this website in Safari.\n" +
                "2. Tap the Share button.\n" +
                "3. Select Add to Home Screen.\n" +
                "4. Tap Add."
            );

        } else {

            alert(
                "ExCenArtInOS installation is not available through the automatic prompt yet.\n\n" +
                "On Android Chrome:\n\n" +
                "1. Open the browser menu (three dots).\n" +
                "2. Select Install app or Add to Home screen.\n" +
                "3. Confirm installation.\n\n" +
                "If the option is missing, check that the website is online and the PWA files have deployed."
            );

        }

    });

}

/* Detect successful installation */
window.addEventListener("appinstalled", () => {

    deferredInstallPrompt = null;

    updateInstallButton();

    console.log("ExCenArtInOS installed successfully.");

});

/* Update button when display mode changes */
const displayMode = window.matchMedia("(display-mode: standalone)");

if (displayMode.addEventListener) {

    displayMode.addEventListener("change", updateInstallButton);

}

/* Initialize PWA */
updateInstallButton();
registerExOSServiceWorker();

/* =========================================
   End of PWA controller
========================================= */
lp