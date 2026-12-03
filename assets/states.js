/* Where Atrium manages homes, read live from the Intranet's one fact sheet.

   The Intranet counts the states off the Property Map: every state with at
   least 25 homes on it (website_llms.service_states in atrium-intranet), so a
   new state shows up on this page by itself, and one stray house never does.
   The page's own text is the fact sheet's fallback list; it is replaced once
   the sheet loads, and kept as it is if the sheet does not.

   Commercial property management is NOT counted (the fact sheet keeps it at
   Florida and Virginia, as people say it), so the pages type that one.

   Fills, by textContent only:
     [data-states]          "Florida, Virginia, Tennessee and Georgia"
     [data-states="notes"]  "Florida, Virginia, Tennessee (the Nashville area) and Georgia"
     [data-states-count]    "4 states"                                              */
(function(root){
  var FACTS='https://atriummanagement.ai/meetatrium/facts.json';

  /* facts.json's service_area -> [{name, note}], or null when there is nothing
     usable (no sheet, no list, or no state in it), so the page keeps its text. */
  function parse(facts){
    var list=facts&&facts.service_area;
    if(!Array.isArray(list))return null;
    var out=[],seen={};
    list.forEach(function(s){
      if(typeof s!=='string')return;
      var m=s.trim().match(/^([A-Za-z][A-Za-z .'-]*?)\s*(?:\(([^()]*)\))?$/);
      if(!m)return;
      var name=m[1].trim();
      if(!name||seen[name])return;
      seen[name]=1;
      out.push({name:name,note:(m[2]||'').trim()});
    });
    return out.length?out:null;
  }

  /* "A", "A and B", "A, B and C": the fact sheet's own way, no serial comma.
     With notes, "Tennessee (Nashville area)" is said "Tennessee (the Nashville area)". */
  function line(states,withNotes){
    var w=states.map(function(s){
      return withNotes&&s.note?s.name+' (the '+s.note+')':s.name;
    });
    if(w.length<2)return w.join('');
    return w.slice(0,-1).join(', ')+' and '+w[w.length-1];
  }

  function count(states){
    return states.length+(states.length===1?' state':' states');
  }

  function apply(doc,states){
    if(!states)return false;
    [].slice.call(doc.querySelectorAll('[data-states]')).forEach(function(el){
      el.textContent=line(states,el.getAttribute('data-states')==='notes');
    });
    [].slice.call(doc.querySelectorAll('[data-states-count]')).forEach(function(el){
      el.textContent=count(states);
    });
    return true;
  }

  function load(doc){
    return fetch(FACTS).then(function(r){
      if(!r.ok)throw new Error(r.status);
      return r.json();
    }).then(function(f){return apply(doc,parse(f))})
      .catch(function(){return false});
  }

  root.AtriumStates={FACTS:FACTS,parse:parse,line:line,count:count,apply:apply,load:load};
  if(root.document)load(root.document);
})(typeof window!=='undefined'?window:globalThis);
