/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-43e44e5a'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "8eff5314621645e1b4a9ef6e0e48334a"
  }, {
    "url": "pwa-512x512.png",
    "revision": "85060a1f9eb5c2b152e983f161285bd2"
  }, {
    "url": "pwa-192x192.png",
    "revision": "2c443ac5c0edf2419ecaf7eace3a17b7"
  }, {
    "url": "index.html",
    "revision": "27293654375ca34ccd6523cb26e5a56b"
  }, {
    "url": "icon.svg",
    "revision": "f630eb18cd9f509dc61b495020456a33"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "1e432e8ed3f962ef1c68b426e24305ea"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/web-ByTGs6AL.js",
    "revision": null
  }, {
    "url": "assets/web-B4UOBIUl.js",
    "revision": null
  }, {
    "url": "assets/index-v2nzMEcV.css",
    "revision": null
  }, {
    "url": "assets/index-CNPTdvAk.js",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "1e432e8ed3f962ef1c68b426e24305ea"
  }, {
    "url": "icon.svg",
    "revision": "f630eb18cd9f509dc61b495020456a33"
  }, {
    "url": "pwa-192x192.png",
    "revision": "2c443ac5c0edf2419ecaf7eace3a17b7"
  }, {
    "url": "pwa-512x512.png",
    "revision": "85060a1f9eb5c2b152e983f161285bd2"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "8eff5314621645e1b4a9ef6e0e48334a"
  }, {
    "url": "manifest.webmanifest",
    "revision": "96d98e0e39e3446e8cba3d2e0e81bf6e"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html"), {
    denylist: [/^\/api\//]
  }));
  workbox.registerRoute(({
    url
  }) => url.pathname.startsWith("/api/"), new workbox.NetworkOnly(), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
