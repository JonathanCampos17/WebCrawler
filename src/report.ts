function sortingPages(pages: Record<string,number>): [string, number][] {
    //converts the pages obkject into an arrar of url, count pairs
    const pagesArr = Object.entries(pages);
    pagesArr.sort((a,b)=> b[1] - a[1]);
    return pagesArr
}

function printReport(pages:Record<string,number>, baseURl:string): void {
   console.log("=============================");
    console.log(`  REPORT for ${baseURl}`);
    console.log("=============================");

    const sortedPages = sortingPages(pages)

    //prints each page
    for(const [url, count]of sortedPages) {
        console.log(`Found ${count} internal links to ${url}`)
    }
}
    export { printReport };

