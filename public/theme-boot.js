(function () {
  try {
    var k = "helhetlig-ros-theme-v1";
    var s = localStorage.getItem(k);
    var d =
      s === "dark" ||
      (s !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    var r = document.documentElement;
    if (d) {
      r.classList.add("dark");
      r.dataset.theme = "dark";
      r.style.colorScheme = "dark";
    } else {
      r.classList.remove("dark");
      r.dataset.theme = "light";
      r.style.colorScheme = "light";
    }
  } catch (e) {}
})();
