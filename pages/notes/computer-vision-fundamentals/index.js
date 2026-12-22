import React, { useState } from 'react';
import poster from './lane_detection.jpeg';
import styles from './video.module.scss';
import Post from '../../../components/Post/Post';
import { vision } from '../../../data/writing';

export default function ComputerVisionFundamentals() {
   const [playing, setPlaying] = useState(false);
   return (
      <Post config={vision}>
         <p>
            How can we pick out lane markings in footage from a camera mounted on a car? Here’s what
            the detector sees on the road.
         </p>
         {playing ? (
            <iframe
               title="Lane detection overlay on highway footage"
               src="https://www.youtube.com/embed/XLw5mLAbIZk?autoplay=1"
               allow="autoplay"
               allowFullScreen
            />
         ) : (
            <a
               className={styles.video}
               href="https://www.youtube.com/watch?v=XLw5mLAbIZk"
               onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  setPlaying(true);
               }}
            >
               <img src={poster} width="1280" height="720" alt="" />
               <span>▶ Play lane detection video</span>
            </a>
         )}
         <ol>
            <li>Convert each frame to grayscale.</li>
            <li>
               Use Canny edge detection to highlight sharp changes in brightness.
               <img
                  width="432"
                  height="288"
                  loading="lazy"
                  decoding="async"
                  src={require('./canny.jpeg')}
                  alt="White edges outlining the lane markings and roadside features against black"
               />
            </li>
            <li>
               Mask out everything outside a polygon covering the road ahead. Use the Hough
               transform to find straight segments in the remaining edges.
               <img
                  width="432"
                  height="288"
                  loading="lazy"
                  decoding="async"
                  src={require('./hough.jpeg')}
                  alt="Detected line segments on the left and right edges of the lane"
               />
            </li>
            <li>
               Overlay the lines on the original frame.
               <img
                  width="432"
                  height="288"
                  loading="lazy"
                  decoding="async"
                  src={require('./result.jpeg')}
                  alt="The detected lane boundaries drawn over the highway photograph"
               />
            </li>
         </ol>
         <h2>Canny edge detection</h2>
         <p>
            Small variations in brightness can produce spurious edges. A Gaussian blur smooths them
            out. Choose an odd kernel size. A larger kernel averages over a wider area.
         </p>
         <p>
            Canny measures the intensity gradient, then uses two thresholds. It keeps strong edges
            and follows connected weaker edges down to the lower threshold.
         </p>
         <pre tabIndex={0} aria-label="Python code for edge detection">
            <code>{`import cv2
import numpy as np

gray = cv2.cvtColor(image, cv2.COLOR_RGB2GRAY)
kernel_size = 3
blur_gray = cv2.GaussianBlur(gray, (kernel_size, kernel_size), 0)
edges = cv2.Canny(blur_gray, low_threshold, high_threshold)`}</code>
         </pre>
         <h2>The Hough transform</h2>
         <p>
            Consider a line y = mx + b. Each pair (m, b) describes one line. Parallel lines share a
            slope m, so their points in this parameter space line up vertically.
         </p>
         <p>
            Now start with a single edge pixel (x, y). Many lines could pass through it. The
            equation b = y − mx gives all their possible slopes and intercepts. When several edge
            pixels lie on the same line, their curves in parameter space intersect at the same pair
            (m, b).
         </p>
         <h2>Finding lane lines</h2>
         <p>
            Vertical lines have undefined slopes. To handle them, we describe a line by its
            perpendicular distance from the origin and the angle of its normal.
         </p>
         <p>ρ = x cos(θ) + y sin(θ)</p>
         <p>
            Each pixel now traces a sinusoidal curve. We divide the parameter space into cells and
            count how many curves pass through each cell. Peaks in the count point to likely lines.
         </p>
         <pre tabIndex={0} aria-label="Python code for detecting line segments">
            <code>{`# rho and theta set the grid resolution in pixels and radians.
# threshold is the minimum vote count.
# Set the minimum line length and maximum gap in pixels.
lines = cv2.HoughLinesP(
    masked_edges, rho, theta, threshold,
    minLineLength=min_line_length, maxLineGap=max_line_gap
)`}</code>
         </pre>
         <p>
            I tuned these parameters by trial and error. You can browse the{' '}
            <a href="https://github.com/nnnvs/lane-detection">lane detection code on GitHub</a> or
            try a{' '}
            <a href="https://medium.com/@maunesh/finding-the-right-parameters-for-your-computer-vision-algorithm-d55643b6f954">
               visual tool for tuning computer vision parameters
            </a>
            .
         </p>
         <p>
            “Finding the Lane Lines” was a project in Udacity’s{' '}
            <a href="https://www.udacity.com/course/self-driving-car-engineer-nanodegree--nd013">
               Self-Driving Car Engineer Nanodegree
            </a>
            .
         </p>
      </Post>
   );
}
