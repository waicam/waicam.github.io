async function loadRecords() {
    let recordsResponse = await fetch("/data/data.tsv");
    let recordsText = await recordsResponse.text();

    return parseRecords(recordsText);
}

function sortRecords(records, options) {
    let result = records.concat();

    result.sort(function(a, b) {
        switch(options.sort) {
            case "by-museum":
                return a.institution.localeCompare(b.institution);
            case "by-title":
                return a.work.localeCompare(b.work);
            case "by-artist":
                return a.artist.localeCompare(b.artist);
            default:
                throw new Error();
        }
    });

    return result;
}

function displayRecords(containerElement, records) {
    let gridContainer = document.createElement("div");
    gridContainer.className = "gridcontainer_works";

    for (let i in records) {
        let record = records[i];

        let workInfo = createWorkInfoElement(record, false);

        gridContainer.appendChild(workInfo);
    }

    containerElement.replaceChildren(gridContainer);
}

function createWorkInfoElement(record, isMainElement) {
    let workInfo = document.createElement("div");
    workInfo.className = "workinfo";

    // Set up top div (for title)

    let topDiv = document.createElement("div");
    if (!isMainElement) {
        topDiv.className = "record_top";
    }

    let workTitle = document.createElement("div");
    if (isMainElement) {
        workTitle.className = "main_title";
    } else {
        workTitle.className = "info_title";
    }
    workTitle.innerText = record.work;
    topDiv.appendChild(workTitle);

    workInfo.appendChild(topDiv);

    // Set up middle div (for image)

    let middleDiv = document.createElement("div");
    if (!isMainElement) {
        middleDiv.className = "record_middle";
    }

    if (record.url !== "?") {
        middleDiv.appendChild(document.createElement("br"));

        let imgElement = document.createElement("img");
        if (isMainElement) {
            imgElement.src = "/imgs/content/" + record.index + ".jpeg";
            imgElement.className = "imglarge";
        } else {
            imgElement.src = "/imgs/content/" + record.index + "-small.jpeg";
            imgElement.className = "imgsmall";
        }
        middleDiv.appendChild(imgElement);

        middleDiv.appendChild(document.createElement("br"));
        middleDiv.appendChild(document.createElement("br"));
    }

    workInfo.appendChild(middleDiv);

    // Set up bottom div (for extra info)

    let bottomDiv = document.createElement("div");
    if (!isMainElement) {
        bottomDiv.className = "record_bottom";
    }

    if (record.artist) {
        let artistElement = document.createElement("span");
        artistElement.className = "info_artist";
        artistElement.innerText = record.artist;
        bottomDiv.appendChild(artistElement);
    }

    if (record.artist && record.year) {
        let commaNode = document.createTextNode(", ");
        commaNode.innerText = ", ";
        bottomDiv.appendChild(commaNode);
    }

    if (record.year) {
        let yearElement = document.createElement("span");
        yearElement.className = "info_year";
        yearElement.innerText = record.year;
        bottomDiv.appendChild(yearElement);
    }

    bottomDiv.appendChild(document.createElement("br"));

    if (record.medium) {
        let mediumElement = document.createElement("span");
        mediumElement.className = "info_medium";
        mediumElement.innerText = record.medium;
        bottomDiv.appendChild(mediumElement);
    }

    bottomDiv.appendChild(document.createElement("br"));
    bottomDiv.appendChild(document.createElement("br"));

    if (record.institution) {
        let institutionElement = document.createElement("span");
        institutionElement.className = "info_institution";
        institutionElement.innerText = record.institution;
        bottomDiv.appendChild(institutionElement);
    }
    if (record.collection) {
        let brElement = document.createElement("br");
        bottomDiv.appendChild(brElement);

        let collectionElement = document.createElement("span");
        collectionElement.className = "info_collection";
        collectionElement.innerText = record.collection;
        bottomDiv.appendChild(collectionElement);
    }

    workInfo.appendChild(bottomDiv);

    let wrapper = null;

    if (!isMainElement) {
        wrapper = document.createElement("a");
        wrapper.className = "displayedrecord";
        wrapper.href = "/work/?work_index=" + record.index;
    } else {
        wrapper = document.createElement("div");
    }

    wrapper.appendChild(workInfo);

    return wrapper;
}

let RECORDS = null;

async function getOrInitRecords() {
    if (RECORDS === null) {
        RECORDS = await loadRecords();
    }

    return RECORDS;
}
