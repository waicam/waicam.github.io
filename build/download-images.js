let fs = await import("node:fs");
let child_process = await import("node:child_process");

let { assert, parseRecords } = await import("../js/common.js");

function clearContentDirectory() {
    let files = fs.readdirSync("imgs/content/");
    for (let i in files) {
        fs.unlinkSync("imgs/content/" + files[i]);
    }
}

async function getImageURLFromRecordURL(recordURL) {
    console.log("Working on " + recordURL + "...");

    if (recordURL.includes("art-collections.museum.ucsb.edu")) {
        let response = await fetch(recordURL);
        let websiteData = await response.text();

        let partialResult = websiteData.split(`<img class="full" src="`)[1];
        if (partialResult === undefined) {
            return null;
        } else {
            let url = partialResult.split(`"`)[0];
            return url;
        }
    } else if (recordURL.includes("collection.carnegieart.org")) {
        let dataURL = "https://collection.carnegieart.org/api/cmoa_objects/object/cmoa%3Aobjects%2F" + recordURL.split("/")[4] + "/_source";

        let response = await fetch(dataURL, {
            headers: {"Authorization": "Basic " + btoa("collections:o41KG!MmJQ$A66")}
        });
        let sourceInfo = await response.json();
        
        let imageInfo = sourceInfo.images[0];
        let url = "https://cmoa-collection-images.s3.amazonaws.com/thing/" + imageInfo.irn + "/sizes/" + imageInfo.filename.split(".")[0] + "-840.jpg";
        return url;
    } else {
        return null;
    }
}

async function downloadImagesFromRecords() {
    let recordsText = fs.readFileSync("data/data.tsv").toString();
    let records = parseRecords(recordsText);

    for (let i in records) {
        let record = records[i];

        if (record.url === "?") {
            console.warn("[WARN] Skipping URL " + record.url);
            continue;
        }

        let imageURL = await getImageURLFromRecordURL(record.url);

        if (imageURL === null) {
            console.warn("[WARN] Skipping URL " + record.url);
            continue;
        }

        let extension = null;
        if (imageURL.endsWith(".jpg") || imageURL.endsWith(".jpeg")) {
            extension = ".jpeg";
        } else if (imageURL.endsWith(".png")) {
            throw new Error("PNG image conversion not yet implemented");
        } else {
            throw new Error("Unrecognized extension in image URL " + record.url + " (record index " + record.index + ")");
        }

        let response = await fetch(imageURL);
        let imageData = await response.arrayBuffer();

        let path = "imgs/content/" + record.index + extension;
        let pathSmall = "imgs/content/" + record.index + "-small" + extension;

        fs.writeFileSync(path, new Uint8Array(imageData));

        child_process.exec("convert " + path + " -resize 160x " + pathSmall);
        console.log("[INFO] Wrote " + record.index + "!");
    }
}

clearContentDirectory();
await downloadImagesFromRecords();
