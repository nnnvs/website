import React from 'react';
import Post from '../../../components/Post/Post';
import { grad } from '../../../data/writing';

export default function HelpfulLinks() {
   return (
      <Post config={grad}>
         <p>
            I started this list for STEM applicants in 2021. Application requirements change, so
            check each program’s current instructions before you apply.
         </p>
         <ul>
            <li>
               <a href="https://www.cs.utexas.edu/graduate/apply">
                  See how UT Austin structures its computer science application
               </a>
            </li>
            <li>
               <a href="https://threadreaderapp.com/thread/933388419589459969.html">
                  Draft a statement of purpose
               </a>
            </li>
            <li>
               <a href="https://cs.brown.edu/people/sk/Memos/Grad-School-Recos/">
                  Ask for a letter of recommendation
               </a>
            </li>
            <li>
               <a href="https://matt.might.net/articles/how-to-apply-and-get-in-to-graduate-school-in-science-mathematics-engineering-or-computer-science/">
                  Plan your application with Matt Might’s guide
               </a>
            </li>
            <li>
               <a href="https://www.reddit.com/r/GradSchool/comments/25gj24/a_somewhat_notgentle_guide_to_getting_into_grad/">
                  Read a student’s perspective on applying with a lower GPA
               </a>
            </li>
            <li>
               <a href="https://guzey.com/follow-up/">Follow up on an unanswered email</a>
            </li>
         </ul>
         <p>
            If you studied at <a href="https://www.bits-pilani.ac.in/">BITS Pilani</a>, look for the
            MLA articles in the BITS2MSPHD Facebook group. The group also shared past admissions
            results and helped applicants connect with alumni at their target universities.
         </p>
         <p>
            Have a resource to add? <a href="mailto:nikhilvs@nyu.edu">Email me</a> or{' '}
            <a href="https://twitter.com/nnnnvs">message me on Twitter</a>.
         </p>
      </Post>
   );
}
