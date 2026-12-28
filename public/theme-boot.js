(function () {
  try {
    var r = document.documentElement;
    r.classList.add("dark");
    r.dataset.theme = "dark";
    r.style.colorScheme = "dark";
    localStorage.setItem("helhetlig-ros-theme-v1", "dark");
  } catch (e) {}
})();
