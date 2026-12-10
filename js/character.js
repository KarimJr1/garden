// character.js - Maryam's pixel-art sprite and her animations (Milestone 3).
//
// Every picture of Maryam is a small grid of letters: one letter = one pixel.
// A "." is see-through. The letters are turned into colors by the palette in
// config.js (Garden.config.character.palette), so you can recolor her there.
//
// She is drawn facing DOWN (toward you), UP (away from you) and RIGHT.
// LEFT is simply the RIGHT pictures flipped, built automatically when the page
// loads, so she looks exactly the same in every direction.
//
// This file only knows how to look and animate. game.js decides where she is.

(function () {
  const C = Garden.config.character;
  const W = C.width;    // 24 game pixels wide
  const H = C.height;   // 32 game pixels tall

  // ---- The pictures ---------------------------------------------------------

  const FRAMES = {
    down: {
      // standing still: neutral, then a gentle "breath" (head 1 pixel lower)
      idle: [
        [
          '........oooooooo........',
          '......oohhhhhhGGo.......',
          '.....ohhhhhhhGGGGo......',
          '....ogddddddddddddo.....',
          '....ogGGGjKjjKjGGGdo....',
          '...ogggKKjKSSKKKKGddo...',
          '...ogggKSSSSSSSSKGddo...',
          '...oGgdSBBBSSBBBsGddo...',
          '...oGgdSSSSSSSSSsGddo...',
          '...oGgdSEEESSEEEsGddo...',
          '...oGgdSSyYSSyYSsddGo...',
          '....ogdSppSnnSppsddo....',
          '....ogdGSSSLLSSSGdo.....',
          '.....ooGGsSllSsGGo......',
          '....oggggGssssGGGGoo....',
          '...ohghhhhGGGGGGGGdGo...',
          '...xgggggGGGGGddddddx...',
          '.xxaaGGGdddDDDDdddGAAxx.',
          'xAAAAAgGGdvWWgGGdAAAAAAx',
          'xaAAAzgGGdAWWgGGdAzAAaAx',
          'xaAAAzghGdAzzghGdAzAAaAx',
          'xaAAAzggGdAzQggGdAzAAaAx',
          'xaAAAzgGGdAzqgGGdAzAAaAx',
          'xAaaaAgGddAzzgGddAAaaaAx',
          'xzzzzzgdGdAzzgdGdazQqQzx',
          '.xSSsAgGGdAzzDDDDAASSSx.',
          '..kSAAgGGdAzzAAAAAAASk..',
          '..xzzzDDDDzzzzzzzzzzzx..',
          '...xxxxffFFxxffFFxxxx...',
          '......xFFFFxxFFFFx......',
          '.......xxxx..xxxx.......',
          '........................'
        ],
        [
          '........................',
          '........oooooooo........',
          '......oohhhhhhGGo.......',
          '.....ohhhhhhhGGGGo......',
          '....ogddddddddddddo.....',
          '....ogGGGjKjjKjGGGdo....',
          '...ogggKKjKSSKKKKGddo...',
          '...ogggKSSSSSSSSKGddo...',
          '...oGgdSBBBSSBBBsGddo...',
          '...oGgdSSSSSSSSSsGddo...',
          '...oGgdSEEESSEEEsGddo...',
          '...oGgdSSyYSSyYSsddGo...',
          '....ogdSppSnnSppsddo....',
          '....ogdGSSSLLSSSGdo.....',
          '....oggGGsSllSsGGGoo....',
          '...ohghhhGssssGGGGdGo...',
          '...xgggggGGGGGddddddx...',
          '.xxaaGGGdddDDDDdddGAAxx.',
          'xAAAAAgGGdvWWgGGdAAAAAAx',
          'xaAAAzgGGdAWWgGGdAzAAaAx',
          'xaAAAzghGdAzzghGdAzAAaAx',
          'xaAAAzggGdAzQggGdAzAAaAx',
          'xaAAAzgGGdAzqgGGdAzAAaAx',
          'xAaaaAgGddAzzgGddAAaaaAx',
          'xzzzzzgdGdAzzgdGdazQqQzx',
          '.xSSsAgGGdAzzDDDDAASSSx.',
          '..kSAAgGGdAzzAAAAAAASk..',
          '..xzzzDDDDzzzzzzzzzzzx..',
          '...xxxxffFFxxffFFxxxx...',
          '......xFFFFxxFFFFx......',
          '.......xxxx..xxxx.......',
          '........................'
        ]
      ],
      // the same two poses with her eyes closed
      blink: [
        [
          '........oooooooo........',
          '......oohhhhhhGGo.......',
          '.....ohhhhhhhGGGGo......',
          '....ogddddddddddddo.....',
          '....ogGGGjKjjKjGGGdo....',
          '...ogggKKjKSSKKKKGddo...',
          '...ogggKSSSSSSSSKGddo...',
          '...oGgdSBBBSSBBBsGddo...',
          '...oGgdSSSSSSSSSsGddo...',
          '...oGgdSSSSSSSSSsGddo...',
          '...oGgdSEEESSEEEsddGo...',
          '....ogdSppSnnSppsddo....',
          '....ogdGSSSLLSSSGdo.....',
          '.....ooGGsSllSsGGo......',
          '....oggggGssssGGGGoo....',
          '...ohghhhhGGGGGGGGdGo...',
          '...xgggggGGGGGddddddx...',
          '.xxaaGGGdddDDDDdddGAAxx.',
          'xAAAAAgGGdvWWgGGdAAAAAAx',
          'xaAAAzgGGdAWWgGGdAzAAaAx',
          'xaAAAzghGdAzzghGdAzAAaAx',
          'xaAAAzggGdAzQggGdAzAAaAx',
          'xaAAAzgGGdAzqgGGdAzAAaAx',
          'xAaaaAgGddAzzgGddAAaaaAx',
          'xzzzzzgdGdAzzgdGdazQqQzx',
          '.xSSsAgGGdAzzDDDDAASSSx.',
          '..kSAAgGGdAzzAAAAAAASk..',
          '..xzzzDDDDzzzzzzzzzzzx..',
          '...xxxxffFFxxffFFxxxx...',
          '......xFFFFxxFFFFx......',
          '.......xxxx..xxxx.......',
          '........................'
        ],
        [
          '........................',
          '........oooooooo........',
          '......oohhhhhhGGo.......',
          '.....ohhhhhhhGGGGo......',
          '....ogddddddddddddo.....',
          '....ogGGGjKjjKjGGGdo....',
          '...ogggKKjKSSKKKKGddo...',
          '...ogggKSSSSSSSSKGddo...',
          '...oGgdSBBBSSBBBsGddo...',
          '...oGgdSSSSSSSSSsGddo...',
          '...oGgdSSSSSSSSSsGddo...',
          '...oGgdSEEESSEEEsddGo...',
          '....ogdSppSnnSppsddo....',
          '....ogdGSSSLLSSSGdo.....',
          '....oggGGsSllSsGGGoo....',
          '...ohghhhGssssGGGGdGo...',
          '...xgggggGGGGGddddddx...',
          '.xxaaGGGdddDDDDdddGAAxx.',
          'xAAAAAgGGdvWWgGGdAAAAAAx',
          'xaAAAzgGGdAWWgGGdAzAAaAx',
          'xaAAAzghGdAzzghGdAzAAaAx',
          'xaAAAzggGdAzQggGdAzAAaAx',
          'xaAAAzgGGdAzqgGGdAzAAaAx',
          'xAaaaAgGddAzzgGddAAaaaAx',
          'xzzzzzgdGdAzzgdGdazQqQzx',
          '.xSSsAgGGdAzzDDDDAASSSx.',
          '..kSAAgGGdAzzAAAAAAASk..',
          '..xzzzDDDDzzzzzzzzzzzx..',
          '...xxxxffFFxxffFFxxxx...',
          '......xFFFFxxFFFFx......',
          '.......xxxx..xxxx.......',
          '........................'
        ]
      ],
      // walking: the two "feet apart" poses (the "passing" pose is the neutral idle one)
      walk: [
        [
          '........................',
          '........oooooooo........',
          '......oohhhhhhGGo.......',
          '.....ohhhhhhhGGGGo......',
          '....ogddddddddddddo.....',
          '....ogGGGjKjjKjGGGdo....',
          '...ogggKKjKSSKKKKGddo...',
          '...ogggKSSSSSSSSKGddo...',
          '...oGgdSBBBSSBBBsGddo...',
          '...oGgdSSSSSSSSSsGddo...',
          '...oGgdSEEESSEEEsGddo...',
          '...oGgdSSyYSSyYSsddGo...',
          '....ogdSppSnnSppsddo....',
          '....ogdGSSSLLSSSGdo.....',
          '.....ooGGsSllSsGGo......',
          '....oggggGssssGGGGoo....',
          '...ohghhhhGGGGGGGGdGo...',
          '.xxxgggggGGGGGddddddx...',
          'xAAaaGGGdddDDDDdddGAAx..',
          'xaAAAAgGGdvWWgGGdAAAAAx.',
          'xaAAAzgGGdAWWgGGdAAAAAAx',
          'xaAAAzghGdAzzghGdAzAAaAx',
          'xaAAAzggGdAzgGgdAAzAAaAx',
          'xAaaaAgGGdAzgGGdAAzAAaAx',
          'xzzzzzAgdGdzgGGdAAzAAaAx',
          '.xSSsAadGGdzgGddAaAaaaAx',
          '..kSAAAgGGdzDDDDAAzQqQzx',
          '..xAAAAgGGdzzAAAAAASSSx.',
          '.xzzzzzDDDDzzzzzzzzzSk..',
          '..xxxxxffFFxxFFFFxxxk...',
          '......xFFFFx.xxxx.......',
          '.......xxxx.............'
        ],
        [
          '........................',
          '........oooooooo........',
          '......oohhhhhhGGo.......',
          '.....ohhhhhhhGGGGo......',
          '....ogddddddddddddo.....',
          '....ogGGGjKjjKjGGGdo....',
          '...ogggKKjKSSKKKKGddo...',
          '...ogggKSSSSSSSSKGddo...',
          '...oGgdSBBBSSBBBsGddo...',
          '...oGgdSSSSSSSSSsGddo...',
          '...oGgdSEEESSEEEsGddo...',
          '...oGgdSSyYSSyYSsddGo...',
          '....ogdSppSnnSppsddo....',
          '....ogdGSSSLLSSSGdo.....',
          '.....ooGGsSllSsGGo......',
          '....oggggGssssGGGGoo....',
          '...ohghhhhGGGGGGGGdGo...',
          '...xgggggGGGGGddddddxxx.',
          '..xaaGGGdddDDDDdddGAAAAx',
          '.xAAAAgGGdvWWgGGdAAAAAAx',
          'xAAAAAgGGdAWWgGGdAzAAaAx',
          'xaAAAzghGdAzzghGdAzAAaAx',
          'xaAAAzggGdAzQAgGGdzAAaAx',
          'xaAAAzgGGdAzqAgGGdAaaaAx',
          'xaAAAgGGdzAzzAgdGdzQqQzx',
          'xAaaagGddzAzzAdGGdASSSx.',
          'xzzzzgGGdzAzzADDDDAASk..',
          '.xSSsgGGdAAzzAAAAAAAAx..',
          '..kSzDDDDzzzzzzzzzzzzzx.',
          '...kxoxFFFFxxffFFxxxxx..',
          '.......xxxx.xFFFFx......',
          '.............xxxx.......'
        ]
      ]
    },
    up: {
      // standing still: neutral, then a gentle "breath" (head 1 pixel lower)
      idle: [
        [
          '........oooooooo........',
          '......oohhhhhhGGo.......',
          '.....ohhhhhhhGGGGo......',
          '....oggggGGGGGGGGGo.....',
          '....ogGggggggggggGdo....',
          '...oggddddddddddddddo...',
          '...ogggGGGGgGGGGGGddo...',
          '...oGggGdGGGgGGdGGddo...',
          '...oGgggdGGGGGGdGGddo...',
          '...oGgggGdGGGGdGGdddo...',
          '...oGggGgdGGGGdGGdddo...',
          '....oggGgGdGGdGGGddo....',
          '.....ogGGgdGGdGGGdo.....',
          '.....oGGddddddddGdo.....',
          '....oggggDDDDDDGGGdo....',
          '...ohhhhhdGGdGGdGGddo...',
          '...xgggggdGGdGGdGGddx...',
          '.xxaGGGGGdGGdGGdGGdGAxx.',
          'xAAAxddddddddddddddxAAAx',
          'xaAAAzGdDDDDDDDDdGzAAaAx',
          'xaAAAzAAAAAzaAAAAAzAAaAx',
          'xaAAAzAAAAAzaAAAAAzAAaAx',
          'xaAAAzAAAAAzaAAAAAzAAaAx',
          'xAaaaAAAAAAzaAAAAAAaaaAx',
          'xzQqQzAaAAAzaAAAzAzzzzzx',
          '.xSSSAAAaAAzaAAzAAASSSx.',
          '..kSAAAAAAAzaAAAAAAASk..',
          '..xzzzzzzzzzzzzzzzzzzx..',
          '...xxxxffFFxxffFFxxxx...',
          '......xFFFFxxFFFFx......',
          '.......xxxx..xxxx.......',
          '........................'
        ],
        [
          '........................',
          '........oooooooo........',
          '......oohhhhhhGGo.......',
          '.....ohhhhhhhGGGGo......',
          '....oggggGGGGGGGGGo.....',
          '....ogGggggggggggGdo....',
          '...oggddddddddddddddo...',
          '...ogggGGGGgGGGGGGddo...',
          '...oGggGdGGGgGGdGGddo...',
          '...oGgggdGGGGGGdGGddo...',
          '...oGgggGdGGGGdGGdddo...',
          '...oGggGgdGGGGdGGdddo...',
          '....oggGgGdGGdGGGddo....',
          '.....ogGGgdGGdGGGdo.....',
          '....oggGddddddddGddo....',
          '...ohhhhhDDDDDDdGGddo...',
          '...xgggggdGGdGGdGGddx...',
          '.xxaGGGGGdGGdGGdGGdGAxx.',
          'xAAAxddddddddddddddxAAAx',
          'xaAAAzGdDDDDDDDDdGzAAaAx',
          'xaAAAzAAAAAzaAAAAAzAAaAx',
          'xaAAAzAAAAAzaAAAAAzAAaAx',
          'xaAAAzAAAAAzaAAAAAzAAaAx',
          'xAaaaAAAAAAzaAAAAAAaaaAx',
          'xzQqQzAaAAAzaAAAzAzzzzzx',
          '.xSSSAAAaAAzaAAzAAASSSx.',
          '..kSAAAAAAAzaAAAAAAASk..',
          '..xzzzzzzzzzzzzzzzzzzx..',
          '...xxxxffFFxxffFFxxxx...',
          '......xFFFFxxFFFFx......',
          '.......xxxx..xxxx.......',
          '........................'
        ]
      ],
      // walking: the two "feet apart" poses (the "passing" pose is the neutral idle one)
      walk: [
        [
          '........................',
          '........oooooooo........',
          '......oohhhhhhGGo.......',
          '.....ohhhhhhhGGGGo......',
          '....oggggGGGGGGGGGo.....',
          '....ogGggggggggggGdo....',
          '...oggddddddddddddddo...',
          '...ogggGGGGgGGGGGGddo...',
          '...oGggGdGGGgGGdGGddo...',
          '...oGgggdGGGGGGdGGddo...',
          '...oGgggGdGGGGdGGdddo...',
          '...oGggGgdGGGGdGGdddo...',
          '....oggGgGdGGdGGGddo....',
          '.....ogGGgdGGdGGGdo.....',
          '.....oGGddddddddGdo.....',
          '....oggggDDDDDDGGGdo....',
          '...ohhhhhdGGdGGdGGddo...',
          '...xgggggdGGdGGdGGddxxx.',
          '..xaGGGGGdGGdGGdGGdGAAAx',
          '.xAAxddddddddddddddxAAAx',
          'xAAAAAGdDDDDDDDDdGzAAaAx',
          'xaAAAzAAAAAzaAAAAAzAAaAx',
          'xaAAAzAAAAAzaAAAAAzAAaAx',
          'xaAAAzAAAAAzaAAAAAAaaaAx',
          'xaAAAzAAAAAzaAAAAAzzzzzx',
          'xAaaaAAaAAAzaAAAzAASSSx.',
          'xzQqQzAAaAAzaAAzAAAASk..',
          '.xSSSAAAAAAzaAAAAAAAAx..',
          '..kSzzzzzzzzzzzzzzzzzzx.',
          '...kxxxFFFFxxffFFxxxxx..',
          '.......xxxx.xFFFFx......',
          '.............xxxx.......'
        ],
        [
          '........................',
          '........oooooooo........',
          '......oohhhhhhGGo.......',
          '.....ohhhhhhhGGGGo......',
          '....oggggGGGGGGGGGo.....',
          '....ogGggggggggggGdo....',
          '...oggddddddddddddddo...',
          '...ogggGGGGgGGGGGGddo...',
          '...oGggGdGGGgGGdGGddo...',
          '...oGgggdGGGGGGdGGddo...',
          '...oGgggGdGGGGdGGdddo...',
          '...oGggGgdGGGGdGGdddo...',
          '....oggGgGdGGdGGGddo....',
          '.....ogGGgdGGdGGGdo.....',
          '.....oGGddddddddGdo.....',
          '....oggggDDDDDDGGGdo....',
          '...ohhhhhdGGdGGdGGddo...',
          '.xxxgggggdGGdGGdGGddx...',
          'xAAaGGGGGdGGdGGdGGdGAx..',
          'xaAAxddddddddddddddxAAx.',
          'xaAAAzGdDDDDDDDDdGAAAAAx',
          'xaAAAzAAAAAzaAAAAAzAAaAx',
          'xaAAAzAAAAAzaAAAAAzAAaAx',
          'xAaaaAAAAAAzaAAAAAzAAaAx',
          'xzQqQzAAAAAzaAAAAAzAAaAx',
          '.xSSSAAaAAAzaAAAzAAaaaAx',
          '..kSAAAAaAAzaAAzAAzzzzzx',
          '..xAAAAAAAAzaAAAAAASSSx.',
          '.xzzzzzzzzzzzzzzzzzzSk..',
          '..xxxxxffFFxxFFFFxxxk...',
          '......xFFFFx.xxxx.......',
          '.......xxxx.............'
        ]
      ]
    },
    right: {
      // standing still: neutral, then a gentle "breath" (head 1 pixel lower)
      idle: [
        [
          '......oooooooo..........',
          '....oohhhhhhGGoo........',
          '...ohhhhhhhGGGGGo.......',
          '..oggddddddddddddo......',
          '..oggGGGGGGGKKKjKKo.....',
          '..oggGGGGGGGKKjKKKo.....',
          '..oggGGGdGGGKKKSSSSk....',
          '..oggGGgGGGGKSSBBBSk....',
          '..oggGGGdGGGSSSSSSSk....',
          '..oggGGgGGGGsSSSEESk....',
          '..oggGGGdGGGsSSSyYSSk...',
          '...ogGGgGGGGsSppSSSSk...',
          '..ogGGGGdGGGsSSSSSLk....',
          '..ogGGGgddddSSSSSllk....',
          '..ogGdGgGGGGsssssok.....',
          '..ogGGhhhhhGGGGGGGo.....',
          '..ogGgGGGGGGGGddddo.....',
          '...oGddGddddddddddo.....',
          '....oGDGAAAAAAAGGdo.....',
          '....xaAAAaAAAAzGGdo.....',
          '....xaAAAaAAAAzhGdo.....',
          '....xaAAAaAAAAzgGdo.....',
          '...xaaAAAaAAAAzGGdx.....',
          '...xaaAAAaaaaaAGddAx....',
          '...xaaAAzzQqQzzGGdAx....',
          '..xAaAzAAASSSAgGGdAx....',
          '..xAAAAzAAASSAgGGdAx....',
          '..xzzzzzzzzzzzDDDDzzx...',
          '...xxxxxFFFFfffFFxxx....',
          '.......xFFFFFFFFFx......',
          '........xxxxxxxxx.......',
          '........................'
        ],
        [
          '........................',
          '......oooooooo..........',
          '....oohhhhhhGGoo........',
          '...ohhhhhhhGGGGGo.......',
          '..oggddddddddddddo......',
          '..oggGGGGGGGKKKjKKo.....',
          '..oggGGGGGGGKKjKKKo.....',
          '..oggGGGdGGGKKKSSSSk....',
          '..oggGGgGGGGKSSBBBSk....',
          '..oggGGGdGGGSSSSSSSk....',
          '..oggGGgGGGGsSSSEESk....',
          '..oggGGGdGGGsSSSyYSSk...',
          '..oggGGgGGGGsSppSSSSk...',
          '..ogGGGGdGGGsSSSSSLk....',
          '..ogGdGgddddSSSSSllk....',
          '..ogGGhhGGGGsssssGo.....',
          '..ogGgGGGGGGGGddddo.....',
          '...oGddGddddddddddo.....',
          '....oGDGAAAAAAAGGdo.....',
          '....xaAAAaAAAAzGGdo.....',
          '....xaAAAaAAAAzhGdo.....',
          '....xaAAAaAAAAzgGdo.....',
          '...xaaAAAaAAAAzGGdx.....',
          '...xaaAAAaaaaaAGddAx....',
          '...xaaAAzzQqQzzGGdAx....',
          '..xAaAzAAASSSAgGGdAx....',
          '..xAAAAzAAASSAgGGdAx....',
          '..xzzzzzzzzzzzDDDDzzx...',
          '...xxxxxFFFFfffFFxxx....',
          '.......xFFFFFFFFFx......',
          '........xxxxxxxxx.......',
          '........................'
        ]
      ],
      // the same two poses with her eyes closed
      blink: [
        [
          '......oooooooo..........',
          '....oohhhhhhGGoo........',
          '...ohhhhhhhGGGGGo.......',
          '..oggddddddddddddo......',
          '..oggGGGGGGGKKKjKKo.....',
          '..oggGGGGGGGKKjKKKo.....',
          '..oggGGGdGGGKKKSSSSk....',
          '..oggGGgGGGGKSSBBBSk....',
          '..oggGGGdGGGSSSSSSSk....',
          '..oggGGgGGGGsSSSSSSk....',
          '..oggGGGdGGGsSSEEESSk...',
          '...ogGGgGGGGsSppSSSSk...',
          '..ogGGGGdGGGsSSSSSLk....',
          '..ogGGGgddddSSSSSllk....',
          '..ogGdGgGGGGsssssok.....',
          '..ogGGhhhhhGGGGGGGo.....',
          '..ogGgGGGGGGGGddddo.....',
          '...oGddGddddddddddo.....',
          '....oGDGAAAAAAAGGdo.....',
          '....xaAAAaAAAAzGGdo.....',
          '....xaAAAaAAAAzhGdo.....',
          '....xaAAAaAAAAzgGdo.....',
          '...xaaAAAaAAAAzGGdx.....',
          '...xaaAAAaaaaaAGddAx....',
          '...xaaAAzzQqQzzGGdAx....',
          '..xAaAzAAASSSAgGGdAx....',
          '..xAAAAzAAASSAgGGdAx....',
          '..xzzzzzzzzzzzDDDDzzx...',
          '...xxxxxFFFFfffFFxxx....',
          '.......xFFFFFFFFFx......',
          '........xxxxxxxxx.......',
          '........................'
        ],
        [
          '........................',
          '......oooooooo..........',
          '....oohhhhhhGGoo........',
          '...ohhhhhhhGGGGGo.......',
          '..oggddddddddddddo......',
          '..oggGGGGGGGKKKjKKo.....',
          '..oggGGGGGGGKKjKKKo.....',
          '..oggGGGdGGGKKKSSSSk....',
          '..oggGGgGGGGKSSBBBSk....',
          '..oggGGGdGGGSSSSSSSk....',
          '..oggGGgGGGGsSSSSSSk....',
          '..oggGGGdGGGsSSEEESSk...',
          '..oggGGgGGGGsSppSSSSk...',
          '..ogGGGGdGGGsSSSSSLk....',
          '..ogGdGgddddSSSSSllk....',
          '..ogGGhhGGGGsssssGo.....',
          '..ogGgGGGGGGGGddddo.....',
          '...oGddGddddddddddo.....',
          '....oGDGAAAAAAAGGdo.....',
          '....xaAAAaAAAAzGGdo.....',
          '....xaAAAaAAAAzhGdo.....',
          '....xaAAAaAAAAzgGdo.....',
          '...xaaAAAaAAAAzGGdx.....',
          '...xaaAAAaaaaaAGddAx....',
          '...xaaAAzzQqQzzGGdAx....',
          '..xAaAzAAASSSAgGGdAx....',
          '..xAAAAzAAASSAgGGdAx....',
          '..xzzzzzzzzzzzDDDDzzx...',
          '...xxxxxFFFFfffFFxxx....',
          '.......xFFFFFFFFFx......',
          '........xxxxxxxxx.......',
          '........................'
        ]
      ],
      // walking: the two "feet apart" poses (the "passing" pose is the neutral idle one)
      walk: [
        [
          '........................',
          '......oooooooo..........',
          '....oohhhhhhGGoo........',
          '...ohhhhhhhGGGGGo.......',
          '..oggddddddddddddo......',
          '..oggGGGGGGGKKKjKKo.....',
          '..oggGGGGGGGKKjKKKo.....',
          '..oggGGGdGGGKKKSSSSk....',
          '..oggGGgGGGGKSSBBBSk....',
          '..oggGGGdGGGSSSSSSSk....',
          '..oggGGgGGGGsSSSEESk....',
          '..oggGGGdGGGsSSSyYSSk...',
          '...ogGGgGGGGsSppSSSSk...',
          '..ogGGGGdGGGsSSSSSLk....',
          '..ogGGGgddddSSSSSllk....',
          '..ogGdGgGGGGsssssok.....',
          '..ogGGhhhhhGGGGGGGo.....',
          '..ogGgGGGGGGGGddddo.....',
          '...oGddGddddddddddo.....',
          '....oGDGAAAAAAAAGdo.....',
          '....xaAAAAaAAAAzGdo.....',
          '....xaAAAAaAAAAzGdo.....',
          '....xaAAAAaAAAAzGdo.....',
          '...xaaAAAAaAAAAzGdo.....',
          '...xaaAAAAaaaaaAdGdo....',
          '...xaaAAAzzQqQzzGGdo....',
          '..xAaAzAAAASSSAgGGdx....',
          '..xAAAAzAAAASSAgGGdAx...',
          '..xzzzzzzzzzzzzDDDDzx...',
          '...xxxFFFFFxxxfffFFx....',
          '......xxxxx..xFFFFFx....',
          '..............xxxxx.....'
        ],
        [
          '........................',
          '......oooooooo..........',
          '....oohhhhhhGGoo........',
          '...ohhhhhhhGGGGGo.......',
          '..oggddddddddddddo......',
          '..oggGGGGGGGKKKjKKo.....',
          '..oggGGGGGGGKKjKKKo.....',
          '..oggGGGdGGGKKKSSSSk....',
          '..oggGGgGGGGKSSBBBSk....',
          '..oggGGGdGGGSSSSSSSk....',
          '..oggGGgGGGGsSSSEESk....',
          '..oggGGGdGGGsSSSyYSSk...',
          '...ogGGgGGGGsSppSSSSk...',
          '..ogGGGGdGGGsSSSSSLk....',
          '..ogGGGgddddSSSSSllk....',
          '..ogGdGgGGGGsssssok.....',
          '..ogGGhhhhhGGGGGGGo.....',
          '..ogGgGGGGGGGGddddo.....',
          '...oGddGddddddddddo.....',
          '....oGDGAAAAAAgGGdo.....',
          '....xaAAaAAAAzgGGdo.....',
          '....xaAAaAAAAzghGdo.....',
          '....xaAAaAAAAzggGdo.....',
          '...xaaAAaAAAAzgGGdx.....',
          '...xaaAAaaaaaAGGdzAx....',
          '...xaaAzzQqQzzGGdzAx....',
          '..xAaAzAASSSAgGGdzAx....',
          '.xAAAAAzAASSAgGGdAAx....',
          '.xAzzzzzzzzzzDDDDzzzx...',
          '..xxxxFFFFFxxxFFFFFx....',
          '......xxxxx..xFFFFFx....',
          '..............xxxxx.....'
        ]
      ]
    }
  };

  // ---- Turn the letter grids into small canvases (done once, at load) ------

  function makeCanvas(rows, flip) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext('2d');
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const letter = rows[y][flip ? W - 1 - x : x];
        if (letter === '.') continue;
        const color = C.palette[letter];
        if (!color) throw new Error('character.js: config.js has no color for "' + letter + '"');
        g.fillStyle = color;
        g.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  }

  function makeSet(src, flip) {
    const idle = src.idle.map(function (rows) { return makeCanvas(rows, flip); });
    const blink = src.blink ? src.blink.map(function (rows) { return makeCanvas(rows, flip); }) : idle;
    const contactA = makeCanvas(src.walk[0], flip);
    const contactB = makeCanvas(src.walk[1], flip);
    // One full step cycle: foot, passing, other foot, passing.
    return { idle: idle, blink: blink, walk: [contactA, idle[0], contactB, idle[0]] };
  }

  const sets = {
    down: makeSet(FRAMES.down, false),
    up: makeSet(FRAMES.up, false),
    right: makeSet(FRAMES.right, false),
    left: makeSet(FRAMES.right, true)
  };

  // ---- Animation state ------------------------------------------------------

  const anim = {
    facing: 'down',   // down, up, left or right
    walking: false,
    time: 0           // seconds spent in the current walking or standing spell
  };

  // Which way should she face? The stronger direction wins. On an exact
  // diagonal she keeps her current look if it fits, so she does not flicker.
  function pickFacing(dx, dy, current) {
    if (dx === 0 && dy === 0) return current;
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    if (ax > ay + 0.01) return dx > 0 ? 'right' : 'left';
    if (ay > ax + 0.01) return dy > 0 ? 'down' : 'up';
    const horizontal = dx > 0 ? 'right' : 'left';
    const vertical = dy > 0 ? 'down' : 'up';
    return (current === horizontal || current === vertical) ? current : horizontal;
  }

  // dirX / dirY: the keys or D-pad. moved: did she really change position
  // (she stands still while pushing against the edge of the screen).
  function update(dt, dirX, dirY, moved) {
    anim.facing = pickFacing(dirX, dirY, anim.facing);
    if (moved && !anim.walking) {
      anim.walking = true;
      anim.time = C.walkFrameSeconds;   // begin on the "passing" frame, it is smoothest
    } else if (!moved && anim.walking) {
      anim.walking = false;
      anim.time = 0;
    }
    anim.time += dt;
  }

  // Works out which picture to show right now.
  function pick() {
    const set = sets[anim.facing];
    if (anim.walking) {
      const index = Math.floor(anim.time / C.walkFrameSeconds) % set.walk.length;
      return { canvas: set.walk[index], mode: 'walk', index: index, blinking: false };
    }
    const breath = Math.floor(anim.time / C.idleFrameSeconds) % 2;
    const blinking = (anim.time % C.blinkEvery) > C.blinkEvery - C.blinkSeconds;
    return { canvas: (blinking ? set.blink : set.idle)[breath], mode: 'idle', index: breath, blinking: blinking };
  }

  // ---- Drawing --------------------------------------------------------------

  // (x, y) is the top-left corner of her 24 x 32 picture, in game pixels.
  function draw(ctx, x, y) {
    const px = Math.round(x);   // whole game pixels only, so she stays sharp
    const py = Math.round(y);

    // A soft shadow on the grass under her feet (drawn first, so she covers it).
    ctx.fillStyle = C.shadowColor;
    ctx.fillRect(px + 5, py + H - 3, W - 10, 2);
    ctx.fillRect(px + 3, py + H - 2, W - 6, 1);

    ctx.drawImage(pick().canvas, px, py);
  }

  Garden.Character = {
    width: W,
    height: H,
    update: update,
    draw: draw,
    // For testing: what is she doing right now?
    info: function () {
      const p = pick();
      return { facing: anim.facing, mode: p.mode, index: p.index, blinking: p.blinking };
    }
  };
})();
