// NOTE: This script is included from both the nodejs build step *and* the HTML!

function assert(condition, message) {
    if (!condition) {
        throw new Error("Assertion failed (see traceback): " + message);
    }
}

function parseRecords(recordsText) {
    let rawRecordsList = recordsText.split("\n");

    let parsedRecords = [];

    let usedIndex = 0;
    for (let i = 1; i < rawRecordsList.length; i ++) {
        let record = rawRecordsList[i].split("\t");

        assert(record.length === 9, "Detected malformed record \"" + rawRecordsList[i] + "\" (you need to fix it in the sheet!)");

        let institution = record[0].trim();
        let artist = record[1].trim();
        let work = record[2].trim();
        let year = record[3].trim();
        let medium = record[4].trim();
        let collection = record[5].trim();
        let url = record[6].trim();
        let source = record[7].trim();
        let status = record[8].trim();

        if (institution === "" || artist === "" || work === "") {
            continue;
        }

        if (year === "n.d." || year === "-") {
            year = "";
        }

        assert(record.institution || !record.collection, "Work should never have a collection but not an institution!");

        parsedRecords.push({
            index: usedIndex,
            institution,
            artist,
            work,
            year,
            medium,
            collection,
            url,
            source,
            status,
        });
        usedIndex += 1;
    }

    return parsedRecords;
}

if (typeof window === "undefined") {
    module.exports = { assert, parseRecords };
}
