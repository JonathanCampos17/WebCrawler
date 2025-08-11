import { url } from "inspector";
import { jsdomTypes } from "vitest/optional-types.js";
import { JSDOM } from 'jsdom';
import { argv } from "process";
import pLimit from 'p-limit'
import { printReport } from "./report";


export function normalizeUrl(url: string): string {

    try{
        const urlObj = new URL(url);
        // Normalize the URL by removing the protocol and trailing slashes
        const myNormString: string =  `${urlObj.host}${urlObj.pathname.replace(/\/$/, '')}`;

        return myNormString;

    } catch (error) {
        console.error("Invalid URL:", url, error);
        throw new Error("Invalid URL provided");
    }
}


export function getUrlsFromHTML(html: string, baseUrl: string): string[] {
    const dom = new JSDOM(html);
    const urls: string[] = [];
    const links = dom.window.document.querySelectorAll('a[href]');
    links.forEach(link => {
        try {
            const url =  link.getAttribute('href');
             if (url) {
                const foundUrl = new URL(url, baseUrl).href;
                urls.push(foundUrl);
             }
        } catch(e) {
            console.error("Did not find any URLs", e);
        }});
        return urls;
    }

class ConcurrentCrawler {
    baseUrl: string;
    pages: Record<string, number>;
    limit: ReturnType<typeof pLimit>

    constructor(baseUrl: string, maxConcurrency: number) {
        this.baseUrl = baseUrl
        this.pages = {} // init the pages object
        this.limit = pLimit(maxConcurrency) // create the concurrent limit
    }


     // New crawl method to start the process
    public async crawl(): Promise<Record<string, number>> {
        await this.crawlPage(this.baseUrl);
        return this.pages;
    }

    private addPageVisit(normalizedUrl: string) : boolean {

        if(normalizedUrl in this.pages) {
            this.pages[normalizedUrl]++;
            return false
        }

        this.pages[normalizedUrl] = 1;
        //returns true if new page
        return true

    }

    
    private async getHtml(currentURl: string): Promise<string | null> {

        return this.limit(async () => {

                try {
                const response = await fetch(currentURl);

                if(!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`)
                }
                const contentType = response.headers.get('Content-Type')

                if(!contentType || !contentType.includes('text/html')) {
                    console.error(`Error: Expected Content-Type "text/html" but received ${contentType} on page: ${currentURl} `)
                }

                const html = await response.text();
                return html
            } catch (error) {
                console.error(`Error fetching html:`, error)
                return null;
            }
    })       

}

private async crawlPage(currentURL: string): Promise<void> {

    //make sure that the currentURl is the same as domain as the baseURl
    const baseUrlObj = new URL(this.baseUrl);
    const currentUrlObj = new URL(currentURL);

    if(currentUrlObj.hostname !== baseUrlObj.hostname){
        return
    }
    
    //get a normalized url
    const normalizedUrl = normalizeUrl(currentURL);


// call new addpagvit method, if not a new page return
    const isNewPage= this.addPageVisit(normalizedUrl);
    if(!isNewPage) {
        return;
    }
    console.log(`Crawling: ${currentURL}`);

    //get the htm from current url using the gethtml method
    const htmlBody = await this.getHtml(currentURL);
    if(!htmlBody) {
        return; // return early if no html to parse
    }

    //get all URLs from the response body html
    const foundUrls: string[] = getUrlsFromHTML(htmlBody, this.baseUrl);


    //create an array of promoses for each URL by calling this.crawlPage(nextURl)
    //The this.limit function is what manages the concurrency
    const promises = foundUrls.map(url => this.limit(() => this.crawlPage(url)));

    // use Promise.all() to await all the concurrent crawl promises
    await Promise.all(promises)

}


}

// crawlSiteAsync function
async function crawlSiteAsync(baseUrl: string, maxConcurrency: number): Promise<Record<string, number>> {
    const crawler = new ConcurrentCrawler(baseUrl, maxConcurrency);
    return await crawler.crawl();
}



async function main() {
if(process.argv.length <=2 || process.argv.length >=4 ) {
     process.exit(1)
} else if(process.argv.length ===3) {
    const baseUrl = process.argv[2]
    const maxConcurrency = 50;
    console.log(`Crawling site -> ${baseUrl} with concurrency of ${maxConcurrency} `);
    try{
        const pages = await crawlSiteAsync(baseUrl, maxConcurrency);

        printReport(pages, baseUrl)

    } catch(err) {
        console.error("An error has occured during the crawl!:", err)
    }
}
}


main();