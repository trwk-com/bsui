
import { Combobox } from "bootstrap";

export interface AutoCompleteOptions<I> {
    threshold: number;
    itemSource: (query: string, abortSignal: AbortSignal) => Promise<I[]>;
    itemValue: (item: I) => string;
    renderItem: (parent: HTMLButtonElement, item: I, index: number) => void;
    renderNotFound: (parent: HTMLElement) => void;
    errorHandler: (err: any) => void;
}

export class AutoComplete<I> {
    _wrapper: HTMLElement;
    _input: HTMLInputElement;
    _menu: HTMLElement;
    _options: AutoCompleteOptions<I>;
    _combo: Combobox;
    _debounceTimer: number | undefined;
    _abortCtrl: AbortController | undefined;

    constructor(wrapper: HTMLElement, menu: HTMLElement, options: AutoCompleteOptions<I>) {
        this._wrapper = wrapper;
        this._input = <HTMLInputElement>this._wrapper.querySelector(".combobox-input");
        this._menu = menu;
        this._options = options;
        this._combo = Combobox.getOrCreateInstance(this._wrapper);

        this._input.addEventListener("input", () => {
            const query = this._input.value.trim();

            clearTimeout(this._debounceTimer);

            if(query.length < this._options.threshold) {
                this._menu.innerHTML = "";
                this._combo.hide();
                return;
            }

            this._debounceTimer = setTimeout(async () => {
                if(this._abortCtrl) {
                    this._abortCtrl.abort();
                }

                this._abortCtrl = new AbortController();

                try {
                    const items = await this._options.itemSource(query, this._abortCtrl.signal);

                    if(items.length) {
                        items.forEach((item, index) => {
                            const btn = document.createElement("button");

                            btn.type = "button";
                            btn.classList.add("menu-item");
                            btn.dataset.bsValue = this._options.itemValue(item);

                            this._options.renderItem(btn, item, index);

                            this._menu.appendChild(btn);
                        });
                    } else {
                        const div = document.createElement("div");

                        div.classList.add("dropdown-item-text", "text-body-secondary", "px-3", "py-2");
                        this._options.renderNotFound(div);

                        this._options.renderNotFound(div);
                    }

                    this._combo.update();
                    this._combo.show();
                } catch(err) {
                    if(err instanceof DOMException && err.name === "AbortError") {
                        return;
                    }

                    if(this._options.errorHandler) {
                        this._options.errorHandler(err);
                    }
                }
            }, 300);
        });
    }
}
