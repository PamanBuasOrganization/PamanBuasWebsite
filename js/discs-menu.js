//THE circle disc thingy script


const INNER_R       = 91;    // hole radius
const BASE_OUTER_R  = 230;   // normal outer radius
const HOVER_OUTER_R = 218;   // hovered wedge pulls in slightly
const GAP_DEG       = 0;     // gap between wedges
const START_ANGLE   = -110.5; // where the first wedge begins, touchesss the footerr heck yeah
const TOTAL_SPAN    = 148;   // total angle covered by the blue wedges

// ---------- spring animation ----------
const STIFFNESS = 0.08;
const DAMPING   = 0.82;

const SVG_NS = "http://www.w3.org/2000/svg";

// Math lol
function polar(r, deg) {
    const rad = (deg * Math.PI) / 180;
    return { x: r * Math.cos(rad), y: r * Math.sin(rad) };
}

// SVG path for one pie slice (ring segment) between two radii and two angles
function describeWedge(rIn, rOut, startDeg, endDeg) {
    const startOuter = polar(rOut, startDeg);
    const endOuter   = polar(rOut, endDeg);
    const endInner   = polar(rIn,  endDeg);
    const startInner = polar(rIn,  startDeg);
    const largeArc = endDeg - startDeg > 180 ? 1 : 0;

    return [
        `M ${startOuter.x.toFixed(2)} ${startOuter.y.toFixed(2)}`,                              // start at outer edge
        `A ${rOut} ${rOut} 0 ${largeArc} 1 ${endOuter.x.toFixed(2)} ${endOuter.y.toFixed(2)}`,  // arc along outer edge
        `L ${endInner.x.toFixed(2)} ${endInner.y.toFixed(2)}`,                                  // line in to inner edge
        `A ${rIn} ${rIn} 0 ${largeArc} 0 ${startInner.x.toFixed(2)} ${startInner.y.toFixed(2)}`, // arc back along inner edge
        "Z"
    ].join(" ");
}

export function initDiscMenu() {
    const slicesContainer = document.getElementById("disc-slices");
    const linkEls = Array.from(document.querySelectorAll(".main-menu-disc .sr-only-links a"));
    if (!slicesContainer || linkEls.length === 0) return;

    // one item per menu link, with the numbers the spring animation needs
    const items = linkEls.map((el) => {
        const baseWeight = parseFloat(el.dataset.weight) || 1;
        return {
            el,
            href: el.getAttribute("href") || "#",
            dialogue: el.getAttribute("data-dialogue"),
            id: el.id,
            label: el.textContent.trim(),
            color: el.dataset.color || "#8e24aa",
            baseWeight,
            weight: baseWeight,        
            weightVel: 0,
            targetWeight: baseWeight,
            outerR: BASE_OUTER_R,      
            outerRVel: 0,
            targetOuterR: BASE_OUTER_R
        };
    });

    let hoveredIndex = -1;

    // wedge element
    const domNodes = items.map((item, idx) => {
        const a = document.createElementNS(SVG_NS, "a");
        a.setAttribute("href", item.href);
        a.setAttribute("class", "disc-slice-group");
        if (item.dialogue) a.setAttribute("data-dialogue", item.dialogue);

        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("class", "disc-slice-path");
        path.setAttribute("fill", item.color);

        const text = document.createElementNS(SVG_NS, "text");
        text.setAttribute("class", "disc-label");
        text.textContent = item.label;

        a.append(path, text);
        slicesContainer.appendChild(a);

        a.addEventListener("mouseenter", () => {
            a.setAttribute("filter", "url(#wedge-pop-shadow)");
            setHover(idx);
        });
        a.addEventListener("mouseleave", () => {
            a.removeAttribute("filter");
            setHover(-1);
        });
        a.addEventListener("focus", () => setHover(idx));
        a.addEventListener("blur", () => setHover(-1));

        // About Us needs its own handler (jumpscare), so forward the click to the real link
        a.addEventListener("click", (event) => {
            if (item.id === "learnMoreButton") {
                event.preventDefault();
                item.el.click();
            }
        });

        return { g: a, path, text };
    });

    // dark filler 
    const backFiller = document.createElementNS(SVG_NS, "path");
    backFiller.setAttribute("fill", "#151c33");
    backFiller.style.pointerEvents = "none";
    backFiller.setAttribute("d", describeWedge(INNER_R, BASE_OUTER_R, START_ANGLE + TOTAL_SPAN, START_ANGLE + 360));
    slicesContainer.insertBefore(backFiller, slicesContainer.firstChild);

    // hovered wedge grows, the others shrink and fade
    function setHover(index) {
        hoveredIndex = index;
        items.forEach((item, i) => {
            const label = domNodes[i].text;
            if (hoveredIndex === -1) {
                item.targetWeight = item.baseWeight;
                item.targetOuterR = BASE_OUTER_R;
                label.style.opacity = "1";
            } else if (i === hoveredIndex) {
                item.targetWeight = item.baseWeight * 2.15;
                item.targetOuterR = HOVER_OUTER_R;
                label.style.opacity = "1";
            } else {
                item.targetWeight = item.baseWeight * 0.48;
                item.targetOuterR = BASE_OUTER_R - 4;
                label.style.opacity = "0.58";
            }
        });
    }

    // ANIMATION
    function animate() {

        //spring
        let totalWeight = 0;
        items.forEach((item) => {
            item.weightVel = (item.weightVel + (item.targetWeight - item.weight) * STIFFNESS) * DAMPING;
            item.weight += item.weightVel;

            item.outerRVel = (item.outerRVel + (item.targetOuterR - item.outerR) * STIFFNESS) * DAMPING;
            item.outerR += item.outerRVel;

            totalWeight += item.weight;
        });

        // make angle the same for all
        const usableSpan = TOTAL_SPAN - GAP_DEG * items.length;
        let cursorAngle = START_ANGLE;

        items.forEach((item, i) => {
            const sliceDeg = (item.weight / totalWeight) * usableSpan;
            const start = cursorAngle + GAP_DEG / 2;
            const end = start + sliceDeg;
            const mid = (start + end) / 2;

            domNodes[i].path.setAttribute("d", describeWedge(INNER_R, item.outerR, start, end));

            // label sits in the middle of the wedge, flipped if it would be upside down
            const labelPos = polar((INNER_R + item.outerR) * 0.53, mid);
            const labelRot = mid > 90 || mid < -90 ? mid + 180 : mid;
            const label = domNodes[i].text;

            label.setAttribute("x", labelPos.x.toFixed(2));
            label.setAttribute("y", labelPos.y.toFixed(2));
            label.setAttribute("transform", `rotate(${labelRot.toFixed(2)} ${labelPos.x.toFixed(2)} ${labelPos.y.toFixed(2)})`);

            cursorAngle += sliceDeg + GAP_DEG;
        });

        requestAnimationFrame(animate);
    }

    animate();
}