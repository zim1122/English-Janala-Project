function pronounceWord(word) {
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = "en-EN"; // English
  window.speechSynthesis.speak(utterance);
}
/**
 * 1. Initial Load of Lessons
 */
const loadLessons = () => {
    fetch("https://openapi.programming-hero.com/api/levels/all")
        .then(res => res.json())
        .then(json => displayLessons(json.data));
}

/**
 * 2. Display Lesson Buttons
 */
const displayLessons = (lessons) => {
    const levelsContainer = document.getElementById("level-container");
    levelsContainer.innerHTML = "";

    for (let lesson of lessons) {
        const btndiv = document.createElement("div");
        btndiv.innerHTML = `
            <button id="lessonbtn-${lesson.level_no}" 
                    onclick="loadLevelWord(${lesson.level_no})" 
                    class="btn btn-outline btn-primary w-full">
                <i class="fa-solid fa-book-open"></i>
                Lesson-${lesson.level_no}
            </button>
        `;
        levelsContainer.appendChild(btndiv);
    }
}

/**
 * 3. Handle Lesson Selection & Style Toggling
 */
const removeActiveClass = () => {
    // Specifically target buttons in the level container to avoid breaking modal buttons
    const buttons = document.querySelectorAll("#level-container .btn");
    buttons.forEach(btn => {
        btn.classList.remove("bg-primary", "text-white", "active");
        btn.classList.add("btn-outline");
    });
}

const loadLevelWord = (id) => {
    // UI Update: Clear previous active states and set new one
    removeActiveClass();
    const clickedBtn = document.getElementById(`lessonbtn-${id}`);
    if (clickedBtn) {
        clickedBtn.classList.add("active", "bg-primary", "text-white");
        clickedBtn.classList.remove("btn-outline");
    }

    // Data Fetch
    const url = `https://openapi.programming-hero.com/api/level/${id}`;
    fetch(url)
        .then(res => res.json())
        .then(data => displayLevelWord(data.data));
}

/**
 * 4. Display Vocabulary Cards
 */
const displayLevelWord = (words) => {
    const wordContainer = document.getElementById("word-container");
    wordContainer.innerHTML = "";

    if (!words || words.length === 0) {
        wordContainer.innerHTML = `
            <div class="text-center col-span-full rounded-xl py-10 space-y-6 font-bangla">
                <img class="mx-auto" src="./assets/alert-error.png" alt="error">
                <p class="text-xl font-medium text-gray-400">এই Lesson এ এখনো কোন Vocabulary যুক্ত করা হয়নি।</p>
                <h2 class="font-bold text-3xl">নেক্সট Lesson এ যান</h2>
            </div>`;
        return;
    }

    words.forEach((word) => {
        const wordElement = document.createElement("div");
        wordElement.innerHTML = `
            <div class="bg-white rounded-xl shadow-sm text-center py-10 px-5 space-y-4 border border-gray-100">
                <h2 class="font-bold text-2xl">${word.word || "শব্দ পাওয়া যাইনি"}</h2>
                <p class="font-semibold text-gray-500">Meaning / Pronunciation</p>
                <div class="text-2xl font-medium font-bangla">
                    ${word.meaning || "অর্থ পাওয়া যাইনি"} / ${word.pronunciation || "উচ্চারণ পাওয়া যাইনি"}
                </div>
                <div class="flex justify-between items-center pt-4">
                    <button onclick="loadWordDetail(${word.id})" class="btn bg-[#1A91FF10] hover:bg-[#1A91FF30] border-none text-[#1A91FF]">
                        <i class="fa-solid fa-circle-info"></i>
                    </button>
                    <button onclick="pronounceWord('${word.word}')" class="btn bg-[#1A91FF10] hover:bg-[#1A91FF30] border-none text-[#1A91FF]">
                        <i class="fa-solid fa-volume-high"></i>
                    </button>
                </div>
            </div>
        `;
        wordContainer.appendChild(wordElement);
    });
}

/**
 * 5. Modal Logic (Figma Style)
 */
const loadWordDetail = async (id) => {
    const url = `https://openapi.programming-hero.com/api/word/${id}`;
    const res = await fetch(url);
    const data = await res.json();
    showWordDetail(data.data);
}

const showWordDetail = (word) => {
    const detailsContainer = document.getElementById('details-container');
    const modal = document.getElementById('word_modal');

    detailsContainer.innerHTML = `
        <div class="space-y-6 text-left">
            <h2 class="text-3xl font-black text-gray-900">
                ${word.word} 
                <span class="text-xl font-medium text-gray-400">
                    ( <span class="text-blue-500">🔊</span> :${word.pronunciation} )
                </span>
            </h2>

            <div>
                <p class="text-gray-400 font-bold uppercase tracking-widest text-[10px] mb-1">Meaning</p>
                <p class="text-2xl font-bold text-gray-800">${word.meaning}</p>
            </div>

            <div>
                <p class="text-gray-400 font-bold uppercase tracking-widest text-[10px] mb-1">Example</p>
                <p class="text-md text-gray-600 leading-relaxed italic">"${word.sentence}"</p>
            </div>

            <div>
                <p class="text-gray-400 font-bold uppercase tracking-widest text-[10px] mb-2">সমার্থক শব্দ গুলো</p>
                <div class="flex flex-wrap gap-2">
                    ${word.synonyms.map(syn => `
                        <span class="px-3 py-1 bg-blue-50 text-blue-600 border border-blue-100 rounded-lg text-sm font-medium">
                            ${syn}
                        </span>
                    `).join('')}
                </div>
            </div>

            <div class="flex justify-center pt-4">
                <form method="dialog">
                    <button class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-10 rounded-full text-sm transition-all transform active:scale-95 shadow-md border-none">
                        Complete Learning
                    </button>
                </form>
            </div>
        </div>
    `;

    modal.showModal();
};

// Initialize app
loadLessons();

document.getElementById('btn-search').addEventListener('click', (event) => {
    const searchInput = document.getElementById('input-search');
    const searchValue = searchInput.value.trim().toLowerCase();
    
    // 1. Clear active lesson selection since we are now in "Search Mode"
    removeActiveClass();

    // 2. Fetch all words (Added missing quote and closing logic)
    fetch("https://openapi.programming-hero.com/api/words/all")
        .then(res => res.json())
        .then(data => {
            const allWords = data.data;
            const filteredWords = allWords.filter(word => 
                word.word.toLowerCase().includes(searchValue)
            );
            
            // 3. Display the results
            displayLevelWord(filteredWords);
        }) // Added missing closing parenthesis
        .catch(err => console.error("Search error:", err)); // Good practice to add a catch
});
 // Added missing closing brace and parenthesis