# Your microphone during the Zoom workshop

**What you will do on this page.** You will set up your microphone so the page hears you while you are on the Zoom call. You will also learn what to do when the page does not hear you.

The page and Zoom both use your microphone at the same time. That usually works. This page covers what can get in the way. Words you do not know are in the [glossary](glossary.md).

## Before the workshop starts

You can do these checks before step 2, with no app running.

**First, Zoom's own test.** It works the same on a Mac and on Windows.

1. Put on headphones, and plug in your headset if you use one.
2. In the Zoom app, open **Settings**, then **Audio**.
3. Click the microphone test button, such as **Test Mic**. The name can differ between Zoom versions.
4. Speak. You should see Zoom's input level move, or hear your voice played back.

**Then, the computer's input level.**

- **Mac.** Open **System Settings**, then click **Sound**, then click **Input**. Click your microphone in the list. Speak, and check that the input level bar moves.
- **Windows 10 or 11.** To open Settings on Windows 10 or 11, click the Start menu, then **Settings**. You can also press the Windows key and I together. Search for "Sound settings" and open it. Find **Input**, and choose your microphone. Speak, and check that its level bar moves. The exact layout differs between Windows versions.

If nothing moves, check your headset's own mute switch. Then try another microphone in the same list.

## Let the computer allow your browser

The computer must allow your browser to use the microphone. Do this before the workshop too. It is the most common reason the page cannot hear you.

**On a Mac.**

1. Open **System Settings**.
2. Click **Privacy & Security**.
3. Click **Microphone**.
4. Switch on your browser.
5. If the Mac asks you to quit and reopen the browser, do that.

**On Windows 10 or 11.**

1. Open Settings. To open Settings on Windows 10 or 11, click the Start menu, then **Settings**. You can also press the Windows key and I together.
2. Search for "Microphone privacy settings" and open it.
3. Switch on access to the microphone. Windows 11 calls it **Microphone access**. Windows 10 calls it **Allow access to the microphone on this device**.
4. Switch on access for desktop apps. Windows 11 calls it **Let desktop apps access your microphone**. Windows 10 calls it **Allow desktop apps to access your microphone**.

**The browser's own question.** The first time you click **Start talking**, the browser asks to use your microphone. In Chrome, a small box opens just below the address bar and names the page. Choose the option that allows the microphone for this site, for example **Allow while visiting the site** or **Allow this time**. Other browsers word it differently.

**No question appears.** The browser may have blocked the microphone earlier.

1. Click the icon to the left of the address bar.
2. Find **Microphone** and set it to **Allow**. If you do not see it, click **Site settings** first.
3. Reload the page and click **Start talking** again.

## Use headphones

Without headphones, your microphone picks up the Zoom audio from your speakers. The page then writes down the host's voice along with yours. Any headphones or earbuds work. Wired ones are the safest choice (see [Bluetooth headsets](#bluetooth-headsets)).

## Mute in Zoom while you practice

Stay muted in Zoom while you test the page. Then the room does not hear every practice sentence. Unmute when the host asks you to speak.

Muting in Zoom usually only stops Zoom from sending your voice. The page can usually still hear the microphone while Zoom shows you as muted.

If the page says **Listening** but no words appear while you are muted:

1. Check that your headset does not have its own mute switch turned on.
2. Check that the microphone is not muted in your computer's sound settings (see [Check which microphone each app uses](#check-which-microphone-each-app-uses)).
3. Stay muted in Zoom. Check the input level bar, as in [Before the workshop starts](#before-the-workshop-starts).
4. If it still does not work, ask in the Zoom chat.

## Check on the page from step 2

The **Start talking** button arrives in step 2. Then run through this check once.

1. In Zoom, click **Mute**.
2. Open the page. Check that the status line says **Ready** in green.
3. Click **Start talking**.
4. If the browser asks to use the microphone, allow it for this site. Chrome offers choices such as **Allow while visiting the site** or **Allow this time**.
5. Say one sentence, such as "Pump one oh one is leaking."
6. Check that your words appear on the page.
7. Click **Stop**.

If no words appeared, choose another microphone and try again. [Check which microphone each app uses](#check-which-microphone-each-app-uses) shows how.

## The page's Microphone menu

The **Microphone** menu picks which microphone the page listens to. It sits next to **Start talking**. It helps when Zoom uses a headset and the browser uses the laptop microphone.

- **Which pages have it.** The finished kit has it from step 2 on. You get it with `npm run step 2` or any later step.
- **If your page has no menu.** You may have built step 2 yourself or with a coding agent. That is fine, because the step does not need the menu. Use the browser and computer settings in [Check which microphone each app uses](#check-which-microphone-each-app-uses) instead.
- **Before you allow the microphone.** The menu shows only **Default microphone**. The browser hides the names of your microphones until you allow it.
- **After you allow it.** Click **Start talking** once and allow the microphone. After that, the menu lists your microphones by name.
- **Names it cannot show.** A microphone the browser gives no name shows as **Microphone 1**, **Microphone 2** and so on.
- **While the page listens.** The menu is greyed out. To change it, click **Stop** first. Choose a microphone. Then click **Start talking** again.
- **Your pick is kept.** The page remembers your pick in this browser, so you only choose once.

**Default microphone** is the one the browser picks for you. The browser and computer settings below change which one that is.

## Check which microphone each app uses

The page and Zoom may use different microphones. For example, Zoom may use your headset while the browser uses the laptop microphone. Check both.

If your page has no **Microphone** menu, skip **In the page** and use the browser and computer steps after it.

**In the page.**

1. Click **Start talking**.
2. If the browser asks, allow the microphone.
3. Click **Stop**. The **Microphone** menu now lists your microphones by name.
4. In the **Microphone** menu, choose the microphone you want. It is usually the same one you use in Zoom.
5. Click **Start talking** again and say a sentence.

[The page's Microphone menu](#the-pages-microphone-menu) explains the menu in full.

**In Chrome or Edge.**

1. Click the icon to the left of the address bar.
2. Click **Site settings**.
3. Check that **Microphone** says **Allow**.
4. To change the default microphone, open the browser's settings and search for "Microphone".
5. Choose your microphone from the menu at the top of that page.
6. Reload the workshop page.

**In Firefox.** Firefox usually shows a menu of microphones when it asks for permission. If it does not ask, click the microphone icon in the address bar. Remove the permission. Then reload the page.

**On a Mac,** the browser usually follows the computer's input.

1. Open **System Settings**.
2. Click **Sound**.
3. Click **Input**.
4. Click your microphone in the list.
5. Speak. Check that the input level bar moves.

**On Windows,** the browser usually follows the computer's input. Open Settings, search for "Sound settings", and choose your microphone under **Input**, as in [Before the workshop starts](#before-the-workshop-starts).

**In Zoom.**

1. Click the small arrow next to the **Mute** button.
2. Under **Select a Microphone**, choose the same microphone as the browser.

After any change, reload the workshop page.

## Bluetooth headsets

When two apps use a Bluetooth headset's microphone at once, the headset can switch to a lower-quality mode. Words can then come out garbled or go missing on the page, and Zoom may sound muffled too.

If that happens, try one of these:

- Use a wired headset.
- Use the laptop's own microphone, and keep your headphones on for listening. Choose the laptop microphone in the page's **Microphone** menu. If your page has no such menu, use the browser or computer settings.

## What the page shows when the microphone fails

**The microphone is blocked.** Right after you click **Start talking**, the status line turns red with the browser's own reason, such as "Permission denied". It may not mention the microphone. Allow the microphone in the browser and on the computer, as [Let the computer allow your browser](#let-the-computer-allow-your-browser) shows. Then reload the page.

**The microphone is in use by another app.** The status line turns red with the browser's reason, such as "Could not start audio source". This happens most often on Windows. Close other apps that use the microphone, except Zoom. Then reload the page. If it still fails, choose a different microphone, as shown above.

**The microphone you picked is not connected.** A line under **Start talking** says "The microphone you picked is not connected, so the page is using the default microphone." The page still listens, with the default microphone. To use the one you picked, plug it back in. Click **Stop**. Then choose it again in the **Microphone** menu.

## If the microphone will not work at all

- **Step 6 and step 7.** You do not need the microphone. Play the **Sample clip** instead, as [step 6](step-6.md) shows.
- **Steps 2 to 5.** Follow the host's demo on the shared screen. Try again after the break.
- **Any step.** Ask in the Zoom chat. Copy the red text from the page. Never paste your key.

More fixes are in [If something breaks](troubleshooting.md#microphone-and-page-problems).

Back to the [README](../README.md).
