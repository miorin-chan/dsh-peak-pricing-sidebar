# Peak pricing timeline

[简体中文](README.zh.md)

The line above the account row spans six hours before and after now in the expanded left sidebar.
The central dot marks now. Orange shows peak hours, blue shows off-peak hours, and green shows Chinese public holidays.

Requires DeepSeek Harness 0.2.2-rc.5.
Run `npm install` in this checkout, then select the directory in **Plugins** > **Add plugin**.
Enable or disable **Peak pricing timeline** in **Plugins**.

The timeline follows the DeepSeek direct API schedule in Beijing time.
See the [project documentation](docs/README.md) for the holiday calendar and development checks.

## Screenshots

At a fixed demo time, the Chinese-language UI shows the pricing timeline and the countdown to the next rate change.

![Sidebar pricing timeline with a countdown to the next rate change](docs/assets/screenshots/main-light.png)

[Dark theme](docs/assets/screenshots/main-dark.png)
