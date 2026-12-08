import { ItemView, Notice, Plugin, WorkspaceLeaf } from "obsidian";
import "@ui-sdk/web/textarea";
import type { UiTextareaElement } from "@ui-sdk/web/textarea";

const VIEW_TYPE = "suiji-scratchpad";
const TITLE = "随记";
const ICON = "square-pen";

export default class SuijiPlugin extends Plugin {
  private text = "";
  private opening: Promise<void> | null = null;
  private unloaded = false;

  onload(): void {
    this.registerView(VIEW_TYPE, (leaf) => new ScratchpadView(leaf, this));
    this.addRibbonIcon(ICON, TITLE, () => this.openScratchpad());
    this.addCommand({
      id: "open",
      name: "打开随记",
      callback: () => this.openScratchpad(),
    });
  }

  onunload(): void {
    this.unloaded = true;
    this.app.workspace.detachLeavesOfType(VIEW_TYPE);
    this.text = "";
  }

  getText(): string {
    return this.text;
  }

  updateText(text: string, source: ScratchpadView): void {
    this.text = text;
    for (const { view } of this.app.workspace.getLeavesOfType(VIEW_TYPE)) {
      if (view instanceof ScratchpadView && view !== source) {
        view.showText(text);
      }
    }
  }

  private openScratchpad(): void {
    if (this.opening || this.unloaded) return;

    this.opening = this.revealScratchpad()
      .catch((error: unknown) => {
        if (this.unloaded) return;
        console.error("随记打开失败", error);
        new Notice("无法打开随记。");
      })
      .finally(() => {
        this.opening = null;
      });
  }

  private async revealScratchpad(): Promise<void> {
    const { workspace } = this.app;
    let [leaf] = workspace.getLeavesOfType(VIEW_TYPE);
    if (!leaf) {
      leaf = workspace.getLeaf("tab");
      await leaf.setViewState({ type: VIEW_TYPE, active: true });
    }
    if (this.unloaded) return;

    await workspace.revealLeaf(leaf);
    if (!this.unloaded && leaf.view instanceof ScratchpadView) {
      leaf.view.focusEditor();
    }
  }
}

class ScratchpadView extends ItemView {
  private field: UiTextareaElement | null = null;
  private editor: HTMLTextAreaElement | null = null;

  constructor(leaf: WorkspaceLeaf, private readonly plugin: SuijiPlugin) {
    super(leaf);
  }

  getViewType(): string {
    return VIEW_TYPE;
  }

  getDisplayText(): string {
    return TITLE;
  }

  getIcon(): string {
    return ICON;
  }

  protected onOpen(): Promise<void> {
    const page = this.contentEl.createDiv({ cls: "suiji-page" });
    const hint = page.createEl("p", {
      cls: "suiji-hint",
      text: "本次会话有效 · 退出 Obsidian 后清空",
    });

    // The SDK registers its custom elements in the plugin's main document.
    // Create the field there so it also works when adopted by a pop-out window.
    const field = document.createElement("ui-textarea") as UiTextareaElement;
    const editor = field.createEl("textarea", {
      cls: "suiji-editor",
      attr: {
        "aria-label": "随记正文",
        "aria-description": hint.textContent,
        autocomplete: "off",
        placeholder: "记下此刻的想法…",
      },
    });
    field.value = this.plugin.getText();
    this.registerDomEvent(editor, "input", () => {
      this.plugin.updateText(editor.value, this);
    });
    this.field = field;
    this.editor = editor;
    page.appendChild(field);
    return Promise.resolve();
  }

  protected onClose(): Promise<void> {
    this.field = null;
    this.editor = null;
    this.contentEl.empty();
    return Promise.resolve();
  }

  focusEditor(): void {
    this.editor?.focus();
  }

  showText(text: string): void {
    if (this.field && this.editor?.value !== text) {
      this.field.value = text;
    }
  }
}
