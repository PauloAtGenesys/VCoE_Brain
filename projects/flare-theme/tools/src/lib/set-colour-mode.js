// Flare_LIB: SetColourMode. Sets or removes the Spark dark-mode attribute (flare-mode="dark").
// $parameters.Mode: "dark" sets it, anything else ("light", "") removes it (light is the default, no attribute).
// $parameters.TargetId: id of one element to scope the mode to that element and its children; empty = the whole page.
var attr = 'flare-mode';
var el = $parameters.TargetId ? document.getElementById($parameters.TargetId) : document.documentElement;
if (!el) {
  $parameters.Applied = false;
} else {
  if ($parameters.Mode === 'dark') { el.setAttribute(attr, 'dark'); } else { el.removeAttribute(attr); }
  $parameters.Applied = true;
}
