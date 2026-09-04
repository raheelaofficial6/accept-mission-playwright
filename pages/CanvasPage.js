import { expect } from "@playwright/test";
import { SAFE_ACTION_TIMEOUT_MS } from "../fixtures/rateLimitFixture";

export class CanvasPage {
  constructor(page) {
    this.page = page;

    // Navigation
    this.toolsButton = page.getByRole("button", { name: "Tools" });
    this.canvasesLink = page.getByRole("link", {
      name: "Canvases",
      exact: true,
    });

    // Canvas builder page
    this.canvasHeading = page.getByRole("heading", { name: "Untitled canvas" });
    this.addSectionButton = page.getByRole("button", { name: "Add section" });
    this.emptyCanvasPrompt = page.getByText("Start building your canvas");
    this.saveTemplateButton = page.getByRole("button", {
      name: "Save template",
    });

    // "Add property" field-picker panel — scoped by its search box rather
    // than by heading text, since the "create a custom field" dialog it can
    // open on top of itself shares the same "Add property" heading.
    this.addPropertyPanel = page
      .getByRole("dialog")
      .filter({ has: page.getByPlaceholder("Search fields") });
    this.ideaTitleField = this.addPropertyPanel.getByText("Idea title", {
      exact: true,
    });
  }

  //navigateToCanvasBuilder
  async navigateToCanvasBuilder() {
    // Warm the app/session first, matching the pattern used elsewhere in the
    // suite — landing cold and direct on a deep studio route skips whatever
    // the app does on initial bootstrap (session check, bundle load).
    if (!this.page.url().includes(new URL(this.page.url()).origin)) {
      await this.page.goto("/");
    }
    await this.page.goto("/studio/canvases/new");
    await this.canvasHeading.waitFor({ state: "visible" });

    console.log("✅ Canvas builder page has been loaded successfully...");
  }

  //addSection — on an empty canvas, "Add section" opens the field picker
  // directly: a section is created by picking the field that seeds it.
  async addSection() {
    await this.addSectionButton.waitFor({ state: "visible" });
    await this.addSectionButton.click();

    await expect(
      this.addPropertyPanel,
      "The field picker should open after clicking Add section",
    ).toBeVisible({ timeout: SAFE_ACTION_TIMEOUT_MS });

    console.log("✅ Field picker has been opened successfully...");
  }

  //addProperty — picks the "Idea title" field from the already-open picker,
  // which both adds the property and completes the section.
  async addProperty() {
    await this.ideaTitleField.waitFor({ state: "visible" });
    await this.ideaTitleField.click();

    await expect(
      this.addPropertyPanel,
      "The field picker should close once a field is picked",
    ).toBeHidden({ timeout: SAFE_ACTION_TIMEOUT_MS });
    await expect(
      this.emptyCanvasPrompt,
      'The "Start building your canvas" empty state should clear once a section is added',
    ).toBeHidden({ timeout: SAFE_ACTION_TIMEOUT_MS });

    console.log("✅ Property has been added to the canvas successfully...");
  }

  //saveTemplate — saves the canvas and confirms it was persisted (moves off
  // the /new draft URL onto the saved canvas's UUID-based /edit URL).
  async saveTemplate() {
    await this.saveTemplateButton.waitFor({ state: "visible" });
    await this.saveTemplateButton.click();

    await expect(
      this.page,
      "Saving the template should move the canvas off the /new draft URL",
    ).toHaveURL(/\/studio\/canvases\/[0-9a-f-]{36}\/edit/, {
      timeout: SAFE_ACTION_TIMEOUT_MS,
    });

    console.log("✅ Canvas template has been saved successfully...");
  }

  //completeCanvasFlow
  async completeCanvasFlow() {
    await this.navigateToCanvasBuilder();
    await this.addSection();
    await this.addProperty();
    await this.saveTemplate();

    return { canvasUrl: this.page.url() };
  }
}
