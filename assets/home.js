/* ================================================================
   HOME PAGE — London home affordability tool + stack explorer
   Needs script.js first (uses window.AO_LOGOS for the tool logos).
================================================================ */

/* ── "How many years' pay is a London home?" ──
   Real figures from the London housing project (HM Land Registry and
   ONS, February 2026; pay from the 2025 earnings survey). Visitors
   pick a borough on the map or in the list, and can swap local pay
   for their own salary. Nothing typed here leaves the browser. */
(function initAffordability() {
  var root = document.getElementById('affordability');
  if (!root) return;

  /* [borough, average price, typical full-time pay, average monthly rent (0 = not published), outline] */
  var ROWS = [
    ["Barking and Dagenham",363817,38467,1684,"M303.2 134.4L300.3 128.9L300.3 122L300.8 126.7L304.3 132.9ZM347.9 147.4L341.6 146L336.1 142.5L331.2 141.8L322 146.6L316.9 146L315.1 144.4L313.1 136.4L309.8 137.1L304.8 134L301 126.5L301 122.3L305.3 122.2L312.8 117.3L313.3 120.5L320.9 114.6L322.7 114.5L324.1 112.3L323.3 110.7L326.2 110.5L327 109.5L325.4 109L326.1 105.8L331.4 102.8L332.4 98.3L331.1 94.6L332.3 94L331.8 92.1L333.2 91.5L332.7 90.4L330.2 90.2L329.4 86L331.7 85.3L330.9 83.2L339.5 75.2L340.3 75.5L340.1 77.3L341.9 78.4L342.1 88.1L340.4 90.6L340.3 94.9L341.9 99.8L340.3 100.6L342.7 101.1L348.3 106.3L354.2 103.3L360.3 102.8L359.1 106.3L360.3 110.3L363.2 113.3L350.5 135Z"],
    ["Barnet",586929,47141,1926,"M168.1 22.3L166.2 27.2L182.5 32.8L185.1 38.4L183.9 39.1L184.3 41.3L185.6 41.2L186.3 43.9L187.8 43.4L194 51L196.2 51.8L193.2 60.6L188.6 65.9L191.7 70.3L189.3 71.5L190.2 75.7L188.9 78.7L185.4 81L182.7 74.5L180.1 81.1L181.8 85.7L181 89L182.7 90.5L178.3 93L175.7 102.1L174.1 104.7L172.2 103.8L166.3 108.3L165.6 111.3L162.7 112.1L161.4 115.9L158.2 116.7L155.9 115.6L154.2 116.9L143.5 103.2L137 103.2L135.7 106.3L133.6 103.8L132.5 95.4L135.6 93.2L125.5 80.1L105.6 54.2L105.5 50.6L109.8 51.3L121.3 48.3L121.7 45.5L126.6 43.1L129.7 45.5L132.6 40.4L132.9 33.6L134.4 34.2L144.1 30.1L145.4 32.4L148.8 29.4L152 27.9L152.7 28.7L154.9 27.4L153.1 24.1L154.8 24.3L155.9 22.6L157.7 23.2L157.1 21.3L161.5 22.7L160.6 25.1L163.5 26.4L165.1 23Z"],
    ["Bexley",406173,43969,1536,"M345.3 233.8L334.5 228.7L326.7 230.6L323.8 229.7L317.1 224.9L310.7 216.9L306.6 215.3L306.3 212.1L311.1 206.9L310.3 205.7L312.6 205.7L311.4 194.8L307.7 192.6L309.9 192.1L309.4 186.4L317.4 178.9L319.4 179.6L322.6 178.2L324.6 180.6L327.9 175.7L330.9 177.3L328 148.6L332.4 147L343.3 152.8L351.1 153.7L355 159.3L355.6 166.6L357.1 169.6L361.4 172.8L365.2 174.5L369.4 173.8L368.8 174.9L370.4 173.5L369.4 175L376.1 171.1L379.2 172.9L374.6 181L376.1 183L375.9 187.9L372 191.5L369.2 192.2L372.2 191.8L372.5 194.8L370.3 196.7L367.2 197.1L362.8 203.1L358.6 205.5L356.9 204.4L352.8 216.8L348.4 215L346.2 223.8L348.1 225.3L346.2 226.1L345.4 230.4L347.8 231.3L347.4 233.5Z"],
    ["Brent",537743,39944,1946,"M154.2 116.9L165.9 132.3L163.5 139.6L160 135.3L153.7 136.7L153.4 139.6L146.9 137.8L143.8 135.9L137.6 136L131.6 133.9L126.1 138.7L120 140.1L117.3 139.4L115.3 137.4L118.1 135.8L119.7 136.5L121.3 134.4L118.8 131.5L113.2 134.7L111.6 134.5L108.4 137.3L105.9 136.4L107.2 130.8L105.2 128.1L105 126.4L105.9 126.3L100.3 121.2L90.9 117.3L94.6 112.2L93.7 108.4L97.6 106.2L95.1 98.9L106.3 91.6L117.9 93L116.9 88.5L113.6 86L120.7 83.4L125.5 80.1L135.6 93.2L132.5 95.4L133.6 103.8L135.7 106.3L137 103.2L143.5 103.2Z"],
    ["Bromley",515200,51225,1663,"M306.6 215.3L310.7 216.9L317.1 224.9L323.8 229.7L326.7 230.6L334.5 228.7L345.3 233.8L348.8 237.4L352.7 246.8L345.1 246.8L346.3 248.3L346.4 257.3L348.3 258.9L346.6 262.7L347.7 267L346.6 266.4L344.5 271.7L345 275.5L343.5 281.8L340.3 285.9L340.7 287.3L334.6 286.1L331.1 287.6L330.2 290L333 296.3L331.1 299.6L329.3 301.6L324.4 301.7L314.4 311.4L314.5 319.7L313.4 320.1L315.4 324.6L318 327.3L315.2 330.5L301.2 334L299.8 331.5L297.1 330.3L292.7 331.5L293.6 326.5L292.6 324.3L287.4 319.3L283.4 323.9L280.6 332.6L278.5 332.6L274.6 317.1L275.5 312.4L273.6 312.9L271 301.8L271.5 299.2L270.2 298.1L266.5 282.4L261.1 277.4L257.4 271.6L256.7 272.1L254.8 260.4L253.2 262.2L249.6 262.6L249.5 253.1L246.2 252.3L240.5 247.9L242.1 245.3L240.7 242.5L236.8 244.5L235.8 242.5L232.5 240.7L230.2 236.9L230.1 233.4L225.9 230.7L227 227.5L227.1 226.9L229.2 222.2L243.7 225L252 222.1L256.8 225.8L256.3 229.3L262.5 231.8L264.4 229.8L265.3 230.9L267.5 229.7L268.7 227.5L269.6 228.4L271.9 223.7L272.9 224.1L274.9 221L278.6 220.3L280.8 218.5L286.5 223.8L287.9 221.9L287 214.7L283.6 215.8L282.3 212.3L280.6 213L280.2 210.9L282.3 210.3L282.5 207.9L283.1 205.7L287.9 208.3L297.9 221.4L299.3 221.2L299.7 222.4Z"],
    ["Camden",778395,53133,2624,"M190.7 104.5L191.6 111.6L199.1 122.2L201.7 130.8L201.8 136L205.2 136.7L206.5 141.1L210 142.9L211 145.9L206.6 146.3L207.8 148.7L201.9 149L199.5 151.1L197.8 147.5L194.5 146.1L191.1 141.5L189.2 141.1L186 130.8L179.7 132.4L177.3 130.1L175.2 131L175 129.5L172.7 129.2L169.7 130.6L167.4 133.8L165.9 132.3L154.2 116.9L155.9 115.6L158.2 116.7L161.4 115.9L162.7 112.1L165.6 111.3L166.3 108.3L172.2 103.8L174.1 104.7L175.7 102.1L181.2 101.6Z"],
    ["Croydon",389585,44326,1556,"M227 227.5L225.9 230.7L230.1 233.4L230.2 236.9L232.5 240.7L235.8 242.5L236.8 244.5L240.7 242.5L242.1 245.3L240.5 247.9L246.2 252.3L249.5 253.1L249.6 262.6L253.2 262.2L254.8 260.4L256.7 272.1L257.4 271.6L261.1 277.4L266.5 282.4L270.2 298.1L271.5 299.2L271 301.8L269.6 302.1L264.7 297.9L262.4 301.5L258.1 294.6L252.6 295.4L249.9 294.4L247.9 298.5L243.6 299.6L245 305.7L243.3 308.1L236.8 311.4L233.6 311.3L233 309.4L229 310.7L229 312.1L226 314L227.6 318.3L224.1 321.2L222.9 326L219.8 326.4L221.4 327.8L212.8 334L210.9 333.8L209.4 338.3L206 338.7L199 327.3L197.1 328.3L195.7 326.9L194.7 328.1L189.6 327.1L188.3 324.5L189.9 322.7L188.5 322.6L189.9 319.5L187.8 319L188.4 317L185.8 311.9L188.5 310.3L194.2 308.5L194.7 306L192.2 304.1L194.8 302.5L192.9 295.8L194.9 294.3L194.3 293L198.3 290.7L200.6 291L202.7 288.4L203.5 290.5L208.7 289.6L206.1 279.7L204.4 279.2L205.8 278.6L206.2 275.1L204.5 273.4L205.5 273.1L203.9 266.5L202.3 265.7L203.3 264.9L200.9 259.5L201.6 256.6L198.6 252.4L203.8 246.6L199.3 239.1L199.4 237.1L200.8 236.8L201.6 234.5L209.2 225.2L219.6 225.5L223 228.1Z"],
    ["Ealing",574237,40889,2052,"M137.6 136L138.1 137.4L135.8 139.2L134.5 142.5L138.7 157.5L138.5 159.3L133.6 159.7L134.8 162.1L133.6 167.4L127.3 168.5L125.4 167.8L120.3 161.2L117.8 163L113.6 162.4L110.1 164.4L111.8 168.1L110 168.5L107.5 167.1L107.7 168.4L104.4 170.6L102.3 167.4L100.6 168.9L98.4 167.5L88.6 167.7L84.2 165.2L77.8 168L73.4 172.6L70.1 167.6L65.7 169.3L55 165.3L57 162.1L61.8 159.1L64 152.7L67.7 149.3L70.5 144L70.3 140.7L51.8 136.8L48.9 134.8L47.8 131.7L60.3 129.6L58.4 125.2L60.4 125.4L69.1 119.1L70.1 120.6L84.7 114.8L90.9 117.3L100.3 121.2L105.9 126.3L105 126.4L105.2 128.1L107.2 130.8L105.9 136.4L108.4 137.3L111.6 134.5L113.2 134.7L118.8 131.5L121.3 134.4L119.7 136.5L118.1 135.8L115.3 137.4L117.3 139.4L120 140.1L126.1 138.7L131.6 133.9Z"],
    ["Enfield",475260,43888,1767,"M256.3 38.6L254.2 49.2L245.1 66.6L245.9 69.4L242.1 72.7L235.3 70.2L202.7 71.7L193.5 69.4L191.7 70.3L188.6 65.9L193.2 60.6L196.2 51.8L194 51L187.8 43.4L186.3 43.9L185.6 41.2L184.3 41.3L183.9 39.1L185.1 38.4L182.5 32.8L166.2 27.2L168.1 22.3L170.6 18.9L172.9 18.5L177.3 10.6L177.3 5.9L184.6 7.9L192.1 5L198.6 5L207 2L218.3 3.3L229.7 8.8L236.3 7.6L256.1 9.8L256.3 23.9L257.7 27Z"],
    ["Greenwich",473900,45274,1943,"M257.5 176.4L254.4 177.1L252.7 175.6L253.4 172.3L256.6 173.9ZM306.6 215.3L299.7 222.4L299.3 221.2L297.9 221.4L287.9 208.3L283.1 205.7L282.5 207.9L278.4 207.2L278.5 202L274.9 201.2L277.2 199.7L276.1 197L272.9 195.7L272 193.3L271.4 188.1L273.6 187.2L273.2 184.8L275.2 185.3L274.3 182L275.9 181.4L266.1 183.3L259.3 182.8L259.8 185.9L258.9 186.7L256.7 185.1L254.8 180.7L258.6 175.3L257 174.1L262.5 173.5L266.9 170L267.5 166.6L264.8 158.9L266.3 156.1L268.5 156.2L273.2 162.2L277.3 164.6L286.9 163.1L296 164L305.6 162.2L308.6 159.6L313.4 151.1L328 148.6L330.9 177.3L327.9 175.7L324.6 180.6L322.6 178.2L319.4 179.6L317.4 178.9L309.4 186.4L309.9 192.1L307.7 192.6L311.4 194.8L312.6 205.7L310.3 205.7L311.1 206.9L306.3 212.1Z"],
    ["Hackney",595563,49482,2589,"M232.5 96.2L234.1 100.5L240.3 107.1L240.1 108.5L249.9 109.6L255.1 114.3L255.9 117.3L255 118.2L256.4 124.2L250 125.2L247.7 123.2L241.8 130.8L238.7 130.3L234.7 132.4L232.8 131.3L233 133.1L231.4 133.3L230.9 134.9L226.6 136.1L225.3 138.3L226 142.4L224.8 143.1L221.3 144.2L221.3 139.3L215.9 137L214.9 133.8L220.3 130.1L221.5 122.4L225.2 122.7L225.3 121.8L223.7 118.1L217.9 116.2L217.1 111.2L213.5 110.8L210.4 107.5L214.6 102.5L213.7 100.1L222.4 98.2L224.8 98.7Z"],
    ["Hammersmith and Fulham",727665,47192,2701,"M146.9 137.8L148 142.5L147.2 145.4L152.1 154.9L153.2 154.2L153.9 155.2L153.9 157.5L152.8 157.7L155.3 162.6L171.1 181.1L173.4 180.9L170.1 190.2L166 191.7L161.6 191.4L154.2 188L151.7 184.9L150.4 177.9L147.6 172.2L144.6 171L139.4 172.5L139.3 164.9L136.8 165.7L134.8 162.1L133.6 159.7L138.5 159.3L138.7 157.5L134.5 142.5L135.8 139.2L138.1 137.4L137.6 136L143.8 135.9Z"],
    ["Haringey",647601,43995,2197,"M242.1 72.7L237.7 80.3L236.2 85.9L237 87.8L232.1 94.3L232.5 96.2L224.8 98.7L222.4 98.2L213.7 100.1L214.6 102.5L210.4 107.5L204.8 102.8L202.4 98.8L196.4 100.6L190.7 104.5L181.2 101.6L175.7 102.1L178.3 93L182.7 90.5L181 89L181.8 85.7L180.1 81.1L182.7 74.5L185.4 81L188.9 78.7L190.2 75.7L189.3 71.5L191.7 70.3L193.5 69.4L202.7 71.7L235.3 70.2Z"],
    ["Harrow",539716,45232,1752,"M125.5 80.1L120.7 83.4L113.6 86L116.9 88.5L117.9 93L106.3 91.6L95.1 98.9L97.6 106.2L93.7 108.4L94.6 112.2L90.9 117.3L84.7 114.8L70.1 120.6L69.1 119.1L61.5 97.2L61.1 91.6L59.3 90L58 84.5L56.6 84.1L54.5 71L68.9 66.6L74.2 63.8L77.2 60.5L82.5 59L87.3 55.7L88.1 56.8L90.8 53.1L99.1 47.3L105.5 50.6L105.6 54.2Z"],
    ["Havering",449700,46045,1564,"M347.9 147.4L350.5 135L363.2 113.3L360.3 110.3L359.1 106.3L360.3 102.8L354.2 103.3L348.3 106.3L342.7 101.1L340.3 100.6L341.9 99.8L340.3 94.9L340.4 90.6L342.1 88.1L341.9 78.4L340.1 77.3L340.3 75.5L339.7 64.5L334.6 55.3L343.5 55.2L350.5 56.6L356.8 52.7L359.2 53.9L359.2 52.9L368.4 52.9L378.8 47.1L394 58.6L400.3 66L397 67.5L395 71.7L403.2 73.1L404.7 83L412.6 94.5L414.7 102.1L426.5 100.5L427.9 107L434.5 112.5L435.2 116.8L436.5 116.7L437.9 119.5L438 121.1L436.7 121.6L420.8 123.1L419 124.1L419.4 126L402.6 129.2L403.6 136.8L402.1 141.1L397.1 141.2L395.2 132.2L394.2 132.3L392.8 136.7L391.2 136L390.3 137.5L392.4 140.6L388.4 140.3L390.6 144.9L391.1 149.7L383.2 151.1L385.1 157L377 160L374.9 165.3L363.5 167.2L358.4 152.9L351.2 147.8Z"],
    ["Hillingdon",477210,42250,1548,"M54.5 71L56.6 84.1L58 84.5L59.3 90L61.1 91.6L61.5 97.2L69.1 119.1L60.4 125.4L58.4 125.2L60.3 129.6L47.8 131.7L48.9 134.8L51.8 136.8L70.3 140.7L70.5 144L67.7 149.3L64 152.7L61.8 159.1L57 162.1L55 165.3L53.6 165.2L52.3 174.7L50.1 179.8L50.9 186.8L53.4 190.1L41.9 197.2L40.4 200.4L41.2 201.2L37.9 201.4L36.6 204.3L28.9 201.9L21.1 200.2L19.3 197.9L10.6 196.9L6.8 193.2L2 193.2L7.7 177.6L7.4 175.6L12.7 169.3L12.1 166.8L13.9 165.2L15.3 160.4L14.1 157.6L11.9 156.4L10.4 151.8L12 141.8L11.1 137.6L8.4 134.1L10.3 131.5L10.4 127.7L17.3 120.3L17.9 117.7L17.4 115.8L15.5 115.5L13.5 110.4L13.8 103.5L11.2 101.8L10.8 98.1L8 95.6L5.4 89.6L4.6 82.8L7 81L5.3 75.7L7.2 67.3L4.6 64.7L5.8 60.9L4.5 59.2L6 56.7L8.9 57.4L10.7 60.5L27 72.4L31.2 69.8L32.9 66.2L35.4 65.7Z"],
    ["Hounslow",509223,40870,1902,"M134.8 162.1L136.8 165.7L139.3 164.9L139.4 172.5L136.8 175.1L134.5 185.8L130.6 187.2L127 185.4L122.8 177.4L120.3 175L117.3 173.7L114.6 174.2L111.2 176L110.9 177.7L107.5 178.2L110.7 178.2L110.3 179L107.3 183.7L99.3 188.4L99.8 192.8L98 194.2L97.8 194.8L97.2 196.3L97.2 196.3L97.5 196.8L97.3 199.8L95.5 199.1L94.2 201.3L92.1 201.9L90.2 199.8L90.4 198.2L86.1 200.3L82.3 199.1L73.4 200L67.9 206.8L65.8 206.9L66.7 209.1L71 212.5L73.6 211.5L76.9 213.1L71.3 217.2L72.2 218.3L66.3 223.9L68.3 229L67.6 230.8L64.5 229.4L61 228.5L57.2 229.4L52.7 223.2L49.9 221.4L45.6 222.8L44.5 224.5L39.1 223.1L39.1 219.7L35 219.5L35.7 215.3L30.4 216.9L29.7 207.9L27.6 208L28.9 201.9L36.6 204.3L37.9 201.4L41.2 201.2L40.4 200.4L41.9 197.2L53.4 190.1L50.9 186.8L50.1 179.8L52.3 174.7L53.6 165.2L55 165.3L65.7 169.3L70.1 167.6L73.4 172.6L77.8 168L84.2 165.2L88.6 167.7L98.4 167.5L100.6 168.9L102.3 167.4L104.4 170.6L107.7 168.4L107.5 167.1L110 168.5L111.8 168.1L110.1 164.4L113.6 162.4L117.8 163L120.3 161.2L125.4 167.8L127.3 168.5L133.6 167.4Z"],
    ["Islington",683506,50692,2733,"M210.4 107.5L213.5 110.8L217.1 111.2L217.9 116.2L223.7 118.1L225.3 121.8L225.2 122.7L221.5 122.4L220.3 130.1L214.9 133.8L215.9 137L221.3 139.3L221.3 144.2L220.8 145.5L215.3 141.9L214.9 144L211 145.9L210 142.9L206.5 141.1L205.2 136.7L201.8 136L201.7 130.8L199.1 122.2L191.6 111.6L190.7 104.5L196.4 100.6L202.4 98.8L204.8 102.8Z"],
    ["Kensington and Chelsea",1225499,52576,3628,"M153.4 139.6L153.7 140.6L158.6 141.2L161 143.7L161.5 145.4L159.9 145.5L162.4 150.5L164.5 150L166.2 154.3L168.3 154L170.4 160.9L172.4 161.1L172.9 164.2L180.2 163.2L183.8 160.2L185.7 167.1L185.4 170.6L188.5 174L175.2 177.5L173.5 180.6L171.1 181.1L155.3 162.6L152.8 157.7L153.9 157.5L153.9 155.2L153.2 154.2L152.1 154.9L147.2 145.4L148 142.5L146.9 137.8Z"],
    ["Kingston upon Thames",569910,46871,1808,"M143.9 255.1L144.5 257.7L141.6 260.3L141.3 262.8L136.7 264L133 263.4L131.2 266.7L121.3 275.6L119.1 278.2L120.8 278.9L117.8 282.8L117 286.4L111.3 294.1L110.4 300.9L103.9 306.9L99.5 308.4L97.8 306.2L99.2 293.7L97.5 290.1L102.8 280.4L104.2 269.4L108.3 267.4L109 264.9L107 258.5L105.7 256.4L104.3 257.4L105.2 255.2L103.3 252.3L107.8 245.1L108.9 229.3L107.5 226.2L104.3 223.6L106.2 220.3L108.2 221.9L110.9 220.8L114.5 224.8L115.4 222.8L116.7 222.7L119 229.9L122.1 228.5L126.9 222L135.5 215.3L137.1 219.2L135.6 222L139.5 239.2L140.6 240.3L139.7 248.2L142.8 251.2Z"],
    ["Lambeth",552190,49034,2522,"M209.3 154.4L211 159.7L208.2 164.4L212.6 168.6L210 173.1L212.4 177.2L210.3 177.8L214.6 180.5L214.3 182.5L216.8 186.2L218.3 184.4L220 189.5L219 193.5L214.4 201L217.8 206.6L221.8 219.8L224.3 225L227.1 226.9L227 227.5L223 228.1L219.6 225.5L209.2 225.2L201.6 234.5L198.6 234L198.3 235.7L193.8 233.8L191 234.3L194.9 228.9L196.2 227.3L195.7 219.5L197.3 219.6L194.7 214.2L196.7 209.9L192.7 210.2L191.6 206.7L193.2 202.6L190.4 201.5L188.3 190.3L188.6 188.8L196.7 183.9L199 177.3L200.2 176.6L200.8 174.5L199.6 174.1L202.8 168.3L204.5 156.7Z"],
    ["Lewisham",491154,45702,1806,"M253.4 172.3L252.7 175.6L254.4 177.1L257.5 176.4L255.8 179.5L255.8 179.5L254.8 180.7L256.7 185.1L258.9 186.7L259.8 185.9L259.3 182.8L266.1 183.3L275.9 181.4L274.3 182L275.2 185.3L273.2 184.8L273.6 187.2L271.4 188.1L272 193.3L272.9 195.7L276.1 197L277.2 199.7L274.9 201.2L278.5 202L278.4 207.2L282.5 207.9L282.3 210.3L280.2 210.9L280.6 213L282.3 212.3L283.6 215.8L287 214.7L287.9 221.9L286.5 223.8L280.8 218.5L278.6 220.3L274.9 221L272.9 224.1L271.9 223.7L269.6 228.4L268.7 227.5L267.5 229.7L265.3 230.9L264.4 229.8L262.5 231.8L256.3 229.3L256.8 225.8L252 222.1L243.7 225L229.2 222.2L228.6 219.9L229.7 217.3L232.8 215.7L234.4 212.6L233.5 209.7L235.1 204.1L237.2 201.9L239.2 203.3L243.2 202.2L245.3 197.8L243 196.3L242.9 190.5L239.5 186.2L238.2 170.7L240 170.6L239.3 169.7L242 168.3L244.2 168.7L245.1 166.4L249.3 166.1Z"],
    ["City of London",697697,46414,0,"M221.3 144.2L224.8 143.1L224.4 145.3L227.3 148.9L228 152.4L225.4 152.6L224.6 154.5L216.4 152.4L207.9 152.4L207.8 148.7L206.6 146.3L211 145.9L214.9 144L215.3 141.9L220.8 145.5Z"],
    ["Merton",604042,50844,2079,"M194.9 228.9L191 234.3L193.8 233.8L198.3 235.7L198.6 234L201.6 234.5L200.8 236.8L199.4 237.1L199.3 239.1L203.8 246.6L198.6 252.4L182.6 255.2L177.5 250.8L170.6 257.6L167.8 255.6L164.5 258.1L162.8 256.3L161.9 257.2L159.5 255.5L155.3 262.3L147 256.4L146.5 253.9L143.9 255.1L142.8 251.2L139.7 248.2L140.6 240.3L139.5 239.2L135.6 222L137.1 219.2L147.3 214.3L157 214.4L168.6 211.1L168.2 217.7L169 219.5L171 217.9L173.2 224.9L182.1 228.5L183.8 228.7L184.7 226.3L192.8 230.2Z"],
    ["Newham",382628,42595,1910,"M300.3 122L300.3 128.9L303.2 134.4L305.7 134.6L309.5 137.4L313.1 137.3L312.4 138.7L315.8 145.8L312.4 146.3L308.9 149.1L304.1 158.5L297.1 160.4L288.5 159.3L279.9 160.7L276.1 159.9L270.8 154.1L270.8 152.1L269.1 151.5L269.4 147.9L267 150.8L267.2 146.7L264.2 144.6L262.9 145.9L261.1 143.4L262 138.7L265.6 136.4L265.8 134.1L264.1 137.4L263.3 136.5L262.8 138L261.2 137.4L261.3 140.9L260.8 137.1L256.3 134.1L254.1 129.5L256.4 124.2L255 118.2L255.9 117.3L259.1 116.3L260.3 118.6L266.5 116.6L267.8 117.7L269.7 117.2L270.5 114.6L272.3 114L273.5 115.5L275.8 114L275.3 113L276.8 112.4L277.9 114.7L288.6 113.7L286.3 108.2L290.5 106L294.2 110.9L295.8 112.2L297.6 111.4L299.2 113.5Z"],
    ["Redbridge",507007,44851,1716,"M334.6 55.3L339.7 64.5L340.3 75.5L339.5 75.2L330.9 83.2L331.7 85.3L329.4 86L330.2 90.2L332.7 90.4L333.2 91.5L331.8 92.1L332.3 94L331.1 94.6L332.4 98.3L331.4 102.8L326.1 105.8L325.4 109L327 109.5L326.2 110.5L323.3 110.7L324.1 112.3L322.7 114.5L320.9 114.6L313.3 120.5L312.8 117.3L305.3 122.2L301 122.3L299.9 113.8L294.6 108.6L299.7 113.5L300.3 122L299.2 113.5L297.6 111.4L295.8 112.2L294.2 110.9L290.5 106L286.3 108.2L288.6 113.7L277.9 114.7L276.8 112.4L275.3 113L272.3 110.3L271.9 105.2L274.2 104.5L274.1 99.6L272.8 99.1L273.2 95.4L272.1 90.5L271 90.1L270.1 82.8L270.4 77.4L274.4 66.3L271.7 62.6L267.7 60.9L270.8 61L274.3 52.6L284.4 63.2L291 60.9L291.3 62.2L289.2 62.5L288.2 65.1L295.9 70.1L301.2 71.9L304.6 69.9L309.5 71.5L311.4 70.4L312.4 66.5L311.1 64.2L314 62.6L315.2 64.8L317.1 64.9L323.6 61.1L325 62.3L330 57.2Z"],
    ["Richmond upon Thames",796950,57233,2276,"M150.7 186.6L145.8 185.8L145.7 192.9L135.5 192.1L134 194L132.5 200.7L138.8 205.4L141.8 210.3L135.5 215.3L126.9 222L122.1 228.5L119 229.9L116.7 222.7L115.4 222.8L114.5 224.8L110.9 220.8L108.2 221.9L106.2 220.3L104.3 223.6L107.5 226.2L108.9 229.3L107.8 245.1L103.3 252.3L98.2 254.1L91.2 244.8L81.4 237.7L71 241.3L68.9 240.8L68.7 239.5L65.8 239.3L65.2 236L67.4 236L67 231.2L64.5 229.4L67.6 230.8L68.3 229L66.3 223.9L72.2 218.3L71.3 217.2L76.9 213.1L73.6 211.5L71 212.5L66.7 209.1L65.8 206.9L67.9 206.8L73.4 200L82.3 199.1L86.1 200.3L90.4 198.2L90.2 199.8L92.1 201.9L94.2 201.3L95.5 199.1L97.3 199.8L97.5 196.8L97.5 196.6L97.5 196.6L98.5 193.6L98.8 193.1L99.4 192.9L99.8 192.8L108.2 200.3L109.3 202.7L106.8 206.6L103.3 208.3L98.4 208.5L95.2 213L97.6 220.3L102.2 222.9L97.7 219.5L96 212.7L100.2 209.5L108.4 206.6L110 203.5L107.1 198.1L100.9 193.4L101.4 188.8L107.4 184.7L113.2 176.4L115.9 175.1L118.8 175.3L122.2 178.5L126.3 186.2L131.6 188L136.1 185.1L137.5 176.6L141.2 172.8L145.3 172.5L148 175.3L148.9 182.7Z"],
    ["Southwark",566892,48681,2388,"M211.8 154.2L223.8 156.1L229.2 158.8L227.8 160.5L229.2 159.1L236.2 160L242.8 154.8L246.5 154.4L249.1 156.7L248.4 164L249.3 166.1L245.1 166.4L244.2 168.7L242 168.3L239.3 169.7L240 170.6L238.2 170.7L239.5 186.2L242.9 190.5L243 196.3L245.3 197.8L243.2 202.2L239.2 203.3L237.2 201.9L235.1 204.1L233.5 209.7L234.4 212.6L232.8 215.7L229.7 217.3L228.6 219.9L229.2 222.2L227.1 226.9L224.3 225L221.8 219.8L217.8 206.6L214.4 201L219 193.5L220 189.5L218.3 184.4L216.8 186.2L214.3 182.5L214.6 180.5L210.3 177.8L212.4 177.2L210 173.1L212.6 168.6L208.2 164.4L211 159.7L209.3 154.4L211.5 154.2Z"],
    ["Sutton",457497,44393,1544,"M198.6 252.4L201.6 256.6L200.9 259.5L203.3 264.9L202.3 265.7L203.9 266.5L205.5 273.1L204.5 273.4L206.2 275.1L205.8 278.6L204.4 279.2L206.1 279.7L208.7 289.6L203.5 290.5L202.7 288.4L200.6 291L198.3 290.7L194.3 293L194.9 294.3L192.9 295.8L194.8 302.5L192.2 304.1L194.7 306L194.2 308.5L188.5 310.3L184.4 306.6L184.9 303.1L179.9 303.4L179.1 300.8L172 294.6L166.8 292.4L164.9 295.6L158.8 299.3L159.4 301.2L158.3 303.7L154.9 304.2L150.1 298.7L156.5 292.9L154.7 286.2L153.8 286.3L153.4 281.6L151.1 277L147.8 274.3L141.4 273.7L141.3 262.8L141.6 260.3L144.5 257.7L143.9 255.1L146.5 253.9L147 256.4L155.3 262.3L159.5 255.5L161.9 257.2L162.8 256.3L164.5 258.1L167.8 255.6L170.6 257.6L177.5 250.8L182.6 255.2Z"],
    ["Tower Hamlets",455307,52000,2391,"M256.4 124.2L254.1 129.5L256.3 134.1L260.8 137.1L261.3 140.9L260.7 143.5L262.5 146.3L264.2 145.2L267 147L267.2 151.2L269.1 148.2L268.6 151.5L270.4 152.4L270.3 153.7L264.9 153.7L261.4 158.9L264.6 167.5L262.8 170.7L257.8 171.6L252.8 168L251.6 164.7L252 157.5L249.4 153.8L250.3 152.9L241.9 152.8L235 158.4L224.6 154.5L225.4 152.6L228 152.4L227.3 148.9L224.4 145.3L224.8 143.1L226 142.4L225.3 138.3L226.6 136.1L230.9 134.9L231.4 133.3L233 133.1L232.8 131.3L234.7 132.4L238.7 130.3L241.8 130.8L247.7 123.2L250 125.2Z"],
    ["Waltham Forest",525119,45350,1748,"M274.3 52.6L270.8 61L267.7 60.9L271.7 62.6L274.4 66.3L270.4 77.4L270.1 82.8L271 90.1L272.1 90.5L273.2 95.4L272.8 99.1L274.1 99.6L274.2 104.5L271.9 105.2L272.3 110.3L275.3 113L275.8 114L273.5 115.5L272.3 114L270.5 114.6L269.7 117.2L267.8 117.7L266.5 116.6L260.3 118.6L259.1 116.3L255.9 117.3L255.1 114.3L249.9 109.6L240.1 108.5L240.3 107.1L234.1 100.5L232.5 96.2L232.1 94.3L237 87.8L236.2 85.9L237.7 80.3L242.1 72.7L245.9 69.4L245.1 66.6L254.2 49.2L256.3 38.6L258.8 38.6L258.4 40.7L262.4 40.5L263.3 42.1L271.8 43.2L274.5 42.4L276.2 47.8Z"],
    ["Wandsworth",678034,54584,2603,"M194.9 228.9L192.8 230.2L184.7 226.3L183.8 228.7L182.1 228.5L173.2 224.9L171 217.9L169 219.5L168.2 217.7L168.6 211.1L157 214.4L147.3 214.3L137.1 219.2L135.5 215.3L141.8 210.3L138.8 205.4L132.5 200.7L134 194L135.5 192.1L145.7 192.9L145.8 185.8L150.7 186.6L156.3 191.4L165.4 193.3L166.6 195.9L165.7 193.3L171.5 191.1L177.4 178.6L189.1 175.5L195.3 176.4L199.6 174.1L200.8 174.5L200.2 176.6L199 177.3L196.7 183.9L188.6 188.8L188.3 190.3L190.4 201.5L193.2 202.6L191.6 206.7L192.7 210.2L196.7 209.9L194.7 214.2L197.3 219.6L195.7 219.5L196.2 227.3Z"],
    ["City of Westminster",872135,52610,3138,"M207.8 148.7L207.9 152.4L203.8 154L202.4 156.5L201.1 168.6L199.6 171.5L194.7 174.4L188.5 174L185.4 170.6L185.7 167.1L183.8 160.2L180.2 163.2L172.9 164.2L172.4 161.1L170.4 160.9L168.3 154L166.2 154.3L164.5 150L162.4 150.5L159.9 145.5L161.5 145.4L161 143.7L158.6 141.2L153.7 140.6L153.4 139.6L153.7 136.7L160 135.3L163.5 139.6L165.9 132.3L167.4 133.8L169.7 130.6L172.7 129.2L175 129.5L175.2 131L177.3 130.1L179.7 132.4L186 130.8L189.2 141.1L191.1 141.5L194.5 146.1L197.8 147.5L199.5 151.1L201.9 149Z"]
  ];
  var TYPICAL_YEARS = 11.9;   // median borough, local pay
  var TYPICAL_PRICE = 539716; // median borough
  var BANDS = [5, 8, 10, 12, 15];
  var MIN_SALARY = 5000, MAX_SALARY = 1000000;

  var svg = root.querySelector('.af-map svg');
  var select = root.querySelector('#afBorough');
  var input = root.querySelector('#afSalary');
  var hint = root.querySelector('.af-hint');
  var readout = root.querySelector('.af-readout');
  var yearsEl = root.querySelector('.af-years');
  var leadEl = root.querySelector('.af-lead');
  var noteEl = root.querySelector('.af-note');
  var NS = 'http://www.w3.org/2000/svg';
  var picked = -1, salary = 0, timer = null;

  var paths = ROWS.map(function (r, i) {
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', r[4]);
    p.addEventListener('click', function () { pick(i === picked ? -1 : i); });
    p.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { p.classList.add('is-hover'); read(i); } });
    p.addEventListener('pointerleave', function () { p.classList.remove('is-hover'); read(picked); });
    svg.appendChild(p);
    var o = document.createElement('option');
    o.value = String(i);
    o.textContent = r[0];
    select.appendChild(o);
    return p;
  });

  function gbp(n) { return '\u00A3' + Math.round(n).toLocaleString('en-GB'); }
  function years(i) { return ROWS[i][1] / (salary || ROWS[i][2]); }
  function band(y) { var b = 0; while (b < BANDS.length && y >= BANDS[b]) b++; return b; }
  function ordinal(n) {
    var t = n % 100, s = (t > 10 && t < 14) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
    return n + s;
  }
  function read(i) {
    readout.textContent = i < 0 ? '' : ROWS[i][0] + ' \u00B7 ' + years(i).toFixed(1) + ' years';
  }
  function extreme(sign) {
    var best = 0;
    ROWS.forEach(function (r, i) { if (sign * years(i) > sign * years(best)) best = i; });
    return best;
  }

  function render() {
    paths.forEach(function (p, i) {
      p.setAttribute('class', 'af-b' + band(years(i)) + (i === picked ? ' is-picked' : ''));
    });
    if (picked >= 0) svg.appendChild(paths[picked]); // outline sits above its neighbours
    select.value = String(picked);
    read(picked);

    var low = extreme(-1), high = extreme(1), lead, note, y;
    if (picked < 0) {
      y = salary ? TYPICAL_PRICE / salary : TYPICAL_YEARS;
      lead = salary
        ? 'of your pay before tax, for the average home in a typical London borough.'
        : 'of local full-time pay, for the average home in a typical London borough.';
      note = 'It runs from ' + years(low).toFixed(1) + ' in ' + ROWS[low][0] + ' to ' + years(high).toFixed(1) + ' in ' + ROWS[high][0] + '.';
    } else {
      var r = ROWS[picked];
      y = years(picked);
      lead = 'of ' + (salary ? 'your pay before tax' : 'local full-time pay') + ', for the average home in ' + r[0] + ' (' + gbp(r[1]) + ').';
      var rank = 1 + ROWS.filter(function (o, i) { return i !== picked && years(i) > y; }).length;
      var place = rank === 1 ? 'The least affordable' : rank === ROWS.length ? 'The most affordable' : ordinal(rank) + ' least affordable';
      note = place + ' of ' + ROWS.length + ' boroughs.';
      if (r[3]) {
        var share = Math.round(r[3] * 12 / (salary || r[2]) * 100);
        note += ' Average rent is ' + gbp(r[3]) + ' a month, ' + share + '% of that pay.';
      }
      if (r[0] === 'City of London') note += salary ? ' The ONS has no rent figure here.' : ' The ONS publishes no pay or rent figure here, so this uses London-wide pay.';
    }
    yearsEl.textContent = y.toFixed(1);
    leadEl.textContent = lead;
    noteEl.textContent = note;
  }

  function pick(i) { picked = i; render(); }

  function readSalary() {
    var raw = input.value.replace(/[\u00A3,\s]/g, '');
    var k = /^\d+(\.\d+)?k$/i.test(raw);
    var n = k ? parseFloat(raw) * 1000 : (/^\d+(\.\d+)?$/.test(raw) ? parseFloat(raw) : NaN);
    var ok = raw === '' || (n >= MIN_SALARY && n <= MAX_SALARY);
    salary = raw !== '' && ok ? n : 0;
    input.setAttribute('aria-invalid', String(!ok));
    hint.classList.toggle('is-error', !ok);
    hint.textContent = ok ? 'Stays in your browser' : 'Try a yearly figure, like 45,000';
    render();
  }

  select.addEventListener('change', function () { pick(Number(select.value)); });
  input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(readSalary, 350); });
  input.addEventListener('change', function () { clearTimeout(timer); readSalary(); });

  root.classList.add('is-ready');
  readSalary();
})();

/* ── Stack explorer ──
   A wall of tool logos; picking one shows what it is used for and
   which projects on this site use it. */
(function initStackExplorer() {
  var root = document.getElementById('stackExplorer');
  if (!root) return;

  var PROJECTS = {
    'tfl-lakehouse': 'TfL Real-Time Lakehouse',
    'london-housing': 'London Housing Analytics',
    'streamshop-cdc': 'StreamShop CDC',
    'air-quality-lakehouse': 'London Air Quality Lakehouse',
    'f1-raceops': 'F1 RaceOps Warehouse',
    'premier-league-warehouse': 'Premier League Warehouse',
    'mini-lake': 'Mini Lake',
    'deep-stock-insights': 'Deep Stock Insights',
    'lstm-prediction': 'LSTM Stock Forecasting',
    'ai-trading-agent': 'AI Trading Agent'
  };
  var CLIENT = 'Used on freelance client work, so there is no public repo to link.';
  var TOOLS = [
    { name: 'Python', logo: 'python', role: 'The language behind every ingestion job, sink and model on this site.', all: true, uses: ['london-housing', 'tfl-lakehouse', 'streamshop-cdc', 'air-quality-lakehouse', 'ai-trading-agent'] },
    { name: 'SQL', logo: 'sql', role: 'Modelling, testing and tuning queries in every warehouse I build.', uses: ['london-housing', 'f1-raceops', 'premier-league-warehouse', 'mini-lake'] },
    { name: 'dbt', logo: 'dbt', role: 'Staging-to-mart models with tests, so transformations are reviewed like code.', uses: ['london-housing', 'tfl-lakehouse', 'streamshop-cdc', 'air-quality-lakehouse', 'f1-raceops', 'premier-league-warehouse', 'mini-lake'] },
    { name: 'Airflow', logo: 'apacheairflow', role: 'Schedules ingestion and keeps each run observable.', uses: ['tfl-lakehouse', 'air-quality-lakehouse'] },
    { name: 'DuckDB', logo: 'duckdb', role: 'Fast local analytics straight over Parquet files.', uses: ['tfl-lakehouse', 'mini-lake'] },
    { name: 'PostgreSQL', logo: 'postgresql', role: 'Source database for change data capture, and a serving layer.', uses: ['london-housing', 'streamshop-cdc', 'air-quality-lakehouse'] },
    { name: 'BigQuery', logo: 'googlebigquery', role: 'Cloud warehouse for dimensional marts and incremental models.', uses: ['premier-league-warehouse'] },
    { name: 'ClickHouse', logo: 'clickhouse', role: 'Column store for query-ready facts from streamed changes.', uses: ['streamshop-cdc'] },
    { name: 'Redpanda', logo: 'redpanda', role: 'Kafka-compatible broker that holds change events in order.', uses: ['streamshop-cdc'] },
    { name: 'Debezium', logo: 'debezium', role: 'Captures row-level changes from Postgres as events.', uses: ['streamshop-cdc'] },
    { name: 'Great Expectations', logo: 'greatexpectations', role: 'Validates every batch before it is trusted.', uses: ['tfl-lakehouse', 'air-quality-lakehouse'] },
    { name: 'GitHub Actions', logo: 'githubactions', role: 'CI that checks the dbt projects on every push.', uses: ['london-housing', 'f1-raceops', 'premier-league-warehouse', 'mini-lake'] },
    { name: 'Docker', logo: 'docker', role: 'Packages services so a stack runs the same anywhere.', uses: ['tfl-lakehouse', 'streamshop-cdc', 'london-housing', 'f1-raceops'] },
    { name: 'AWS', logo: 'amazonwebservices', role: 'S3, IAM, EC2 and RDS on freelance and Somalis in Tech work.', note: 'Used on client and community work, so there is no public repo to link.' },
    { name: 'Snowflake', logo: 'snowflake', role: 'Cloud warehouse on client data platforms.', note: CLIENT },
    { name: 'Terraform', logo: 'terraform', role: 'Infrastructure defined as code for client platforms.', note: CLIENT },
    { name: 'Power BI', logo: 'powerbi', role: 'KPI dashboards at HQ Analytics that let operations and commercial teams answer their own questions.', note: 'Used at work, so there is no public repo to link.' },
    { name: 'Tableau', logo: 'tableau', role: 'Engagement dashboards at Somalis in Tech, and the presentation layer for my own warehouses.', uses: ['f1-raceops', 'london-housing'] },
    { name: 'FastAPI', logo: 'fastapi', role: 'APIs that serve model predictions.', uses: ['deep-stock-insights', 'ai-trading-agent'] },
    { name: 'TensorFlow', logo: 'tensorflow', role: 'Deep learning models for time-series forecasting.', uses: ['deep-stock-insights', 'lstm-prediction'] },
    { name: 'PyTorch', logo: 'pytorch', role: 'Model training for the trading agent.', uses: ['ai-trading-agent'] }
  ];

  var grid = root.querySelector('.sx-grid');
  var panel = root.querySelector('.sx-panel');
  var tiles = [];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function mark(t, big) {
    var logo = t.logo && window.AO_LOGOS && window.AO_LOGOS.make(t.logo);
    var m = logo || el('span', 'sx-mono', t.mono || t.name.slice(0, 2));
    return m;
  }

  function show(i) {
    var t = TOOLS[i];
    tiles.forEach(function (b, j) { b.setAttribute('aria-pressed', String(i === j)); });
    panel.textContent = '';
    var head = el('div', 'sx-head');
    head.appendChild(mark(t, true));
    head.appendChild(el('h3', 'sx-name', t.name));
    panel.appendChild(head);
    panel.appendChild(el('p', 'sx-role', t.role));
    if (t.uses) {
      panel.appendChild(el('p', 'sx-count', 'Used in'));
      var ul = el('ul', 'sx-uses');
      t.uses.forEach(function (id) {
        var li = el('li');
        var a = el('a', null, PROJECTS[id]);
        a.href = 'projects.html#' + id;
        li.appendChild(a);
        ul.appendChild(li);
      });
      if (t.all) {
        var more = el('li');
        var all = el('a', null, 'and most other projects');
        all.href = 'projects.html';
        more.appendChild(all);
        ul.appendChild(more);
      }
      panel.appendChild(ul);
    } else {
      panel.appendChild(el('p', 'sx-note', t.note));
    }
  }

  TOOLS.forEach(function (t, i) {
    var li = el('li');
    var b = el('button', 'sx-tile');
    b.type = 'button';
    b.appendChild(mark(t));
    b.appendChild(el('span', 'sx-label', t.name));
    b.addEventListener('click', function () { show(i); });
    b.addEventListener('focus', function () { show(i); });
    b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') show(i); });
    li.appendChild(b);
    grid.appendChild(li);
    tiles.push(b);
  });
  show(2);
})();
