/** @type {import("next").NextConfig} */
const nextConfig = {
  // The pages are files, not routes. beforeFiles runs ahead of Next's own
  // routing, so a request for /about is answered by the copy of /about
  // rather than by the placeholder page.
  async rewrites() {
    return {
      beforeFiles: [
              {
                      "source": "/",
                      "destination": "/index.html"
              },
              {
                      "source": "/work/red-room",
                      "destination": "/work/red-room/index.html"
              },
              {
                      "source": "/work/red-room/",
                      "destination": "/work/red-room/index.html"
              },
              {
                      "source": "/work",
                      "destination": "/work/index.html"
              },
              {
                      "source": "/work/",
                      "destination": "/work/index.html"
              },
              {
                      "source": "/about",
                      "destination": "/about/index.html"
              },
              {
                      "source": "/about/",
                      "destination": "/about/index.html"
              },
              {
                      "source": "/journal",
                      "destination": "/journal/index.html"
              },
              {
                      "source": "/journal/",
                      "destination": "/journal/index.html"
              },
              {
                      "source": "/contact",
                      "destination": "/contact/index.html"
              },
              {
                      "source": "/contact/",
                      "destination": "/contact/index.html"
              },
              {
                      "source": "/work/neutral-ground",
                      "destination": "/work/neutral-ground/index.html"
              },
              {
                      "source": "/work/neutral-ground/",
                      "destination": "/work/neutral-ground/index.html"
              },
              {
                      "source": "/work/bare-skin",
                      "destination": "/work/bare-skin/index.html"
              },
              {
                      "source": "/work/bare-skin/",
                      "destination": "/work/bare-skin/index.html"
              },
              {
                      "source": "/work/winter-concrete",
                      "destination": "/work/winter-concrete/index.html"
              },
              {
                      "source": "/work/winter-concrete/",
                      "destination": "/work/winter-concrete/index.html"
              },
              {
                      "source": "/journal/one-colour-one-gesture",
                      "destination": "/journal/one-colour-one-gesture/index.html"
              },
              {
                      "source": "/journal/one-colour-one-gesture/",
                      "destination": "/journal/one-colour-one-gesture/index.html"
              },
              {
                      "source": "/journal/tailoring-in-tall-grass",
                      "destination": "/journal/tailoring-in-tall-grass/index.html"
              },
              {
                      "source": "/journal/tailoring-in-tall-grass/",
                      "destination": "/journal/tailoring-in-tall-grass/index.html"
              },
              {
                      "source": "/journal/packing-light",
                      "destination": "/journal/packing-light/index.html"
              },
              {
                      "source": "/journal/packing-light/",
                      "destination": "/journal/packing-light/index.html"
              },
              {
                      "source": "/journal/what-a-face-holds",
                      "destination": "/journal/what-a-face-holds/index.html"
              },
              {
                      "source": "/journal/what-a-face-holds/",
                      "destination": "/journal/what-a-face-holds/index.html"
              },
              {
                      "source": "/journal/colour-at-high-noon",
                      "destination": "/journal/colour-at-high-noon/index.html"
              },
              {
                      "source": "/journal/colour-at-high-noon/",
                      "destination": "/journal/colour-at-high-noon/index.html"
              },
              {
                      "source": "/work/indoor-season",
                      "destination": "/work/indoor-season/index.html"
              },
              {
                      "source": "/work/indoor-season/",
                      "destination": "/work/indoor-season/index.html"
              },
              {
                      "source": "/work/lifeguard-blue",
                      "destination": "/work/lifeguard-blue/index.html"
              },
              {
                      "source": "/work/lifeguard-blue/",
                      "destination": "/work/lifeguard-blue/index.html"
              },
              {
                      "source": "/journal/warm-lamps-cold-coats",
                      "destination": "/journal/warm-lamps-cold-coats/index.html"
              },
              {
                      "source": "/journal/warm-lamps-cold-coats/",
                      "destination": "/journal/warm-lamps-cold-coats/index.html"
              },
              {
                      "source": "/journal/two-white-days",
                      "destination": "/journal/two-white-days/index.html"
              },
              {
                      "source": "/journal/two-white-days/",
                      "destination": "/journal/two-white-days/index.html"
              }
      ],
    }
  },
}

export default nextConfig
