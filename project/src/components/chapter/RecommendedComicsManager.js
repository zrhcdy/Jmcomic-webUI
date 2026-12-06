import { jmApi } from "../../api/JmcomicApi.js";
import { lazyLoader } from "../../dom/LazyLoader.js";

export class RecommendationsComicManager {
    album;
    recommendedComicsDom;
    recommendedComicsCrDom;
    constructor() {
        this.recommendedComicsDom = document.querySelector(
            ".recommended-comics",
        );
        this.recommendedComicsCrDom =
            this.recommendedComicsDom.querySelector(".rc-cr");
    }
    init(album) {
        this.album = album;
        this.recommendedComicsCrDom.innerHTML = this.album.related_list
            .map((data) => this.#getRCItemHTML(data))
            .join("");
        for(let cover of this.recommendedComicsCrDom.querySelectorAll(".item-cover")){
            lazyLoader.addCover(cover)
        }
        this.#addClickEvent();
    }
    #getRCItemHTML(data) {
        return `
        <div class="rc-item" data-cid="${data.id}">
            <div class="item-cover" data-src="${jmApi.getCoverImageURL(data.id)}" data-id="${data.id}">
                <img alt="封面" />
            </div>
            <div class="item-info">
                <h1 class="item-title">${data.name}</h1>
                <h2 class="item-aname">${data.author}</h2>
            </div>
        </div>
        `;
    }
    #addClickEvent() {
        for (let i = 0; i < this.recommendedComicsCrDom.children.length; i++) {
            let ele = this.recommendedComicsCrDom.children[i];
            ele.addEventListener("click", () => {
                open("./chapter.html?id=" + ele.dataset.cid);
            });
        }
    }
}
