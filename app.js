(function () {
  'use strict';
  var A = window.A11yQuick, $ = function (id) { return document.getElementById(id); }, code = A.bookmarklet();
  $('bm').href = code;
  $('bm').addEventListener('click', function (e) { e.preventDefault(); $('msg').textContent = 'Drag the button to your bookmarks bar instead of clicking it here. To try it now, use "Try it on this page".'; });
  $('copy').onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(function () { $('msg').textContent = 'Bookmarklet code copied (' + code.length + ' characters).'; }, function () { $('msg').textContent = 'Could not copy. Right-click the button and copy the link address instead.'; }); };
  $('runHere').onclick = function () { var r = A.run(); $('msg').textContent = r ? 'Found ' + r.length + ' problems on this page. The panel at the top right lists them.' : 'Check closed.'; };
})();
