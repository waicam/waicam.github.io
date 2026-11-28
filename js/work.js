let workInfoElement = document.getElementById("workInfo");

let queryParams = new URLSearchParams(document.location.search);
let workIndex = queryParams.get("work_index");

document.addEventListener("DOMContentLoaded", async function() {
    let records = await getOrInitRecords();

    if (workIndex === null || isNaN(parseInt(workIndex))) {
        let errorMessage = document.createElement("h2");
        errorMessage.innerText = "Invalid URL :(";

        workInfoElement.appendChild(errorMessage);
    }

    let parsedWorkIndex = parseInt(workIndex);

    if (parsedWorkIndex >= records.length) {
        let errorMessage = document.createElement("h2");
        errorMessage.innerText = "Could not find work with that id :(";

        workInfoElement.appendChild(errorMessage);
    } else {
        let record = records[parsedWorkIndex];

        let workInfo = createWorkInfoElement(record, true);

        workInfoElement.appendChild(workInfo);
    }
});
