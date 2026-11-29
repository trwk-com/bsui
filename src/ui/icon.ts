
import iconMap from "bootstrap-icons/font/bootstrap-icons.json";

export type IconName = keyof typeof iconMap;

export function icon(name: IconName, ...classes: string[]): HTMLElement {
    const res = document.createElement("i");

    res.classList.add("bi", "bi-" + name);
    classes.forEach((cls) => res.classList.add(cls));

    return res;
}
