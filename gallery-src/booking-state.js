// @ts-check
/** @typedef {'draft'|'review'|'request'|'offer'|'booked'|'cancel'|'pickup'|'hold'|'moving'|'delivery'|'due'|'paid'|'issue'|'done'|'closed'} BookingStep */
/** @type {Record<BookingStep, readonly BookingStep[]>} */
const bookingSteps={
 draft:['review','request'], review:['draft','request'],
 request:['offer','booked','cancel','closed'], offer:['booked','cancel','closed','request'],
 booked:['pickup','cancel','hold'], cancel:['request','offer','booked','pickup','closed'],
 pickup:['pickup','moving','hold','cancel'], moving:['delivery','hold'],
 delivery:['delivery','due','hold'], hold:['pickup','delivery','booked','moving'],
 due:['paid'], paid:['done','issue'], issue:['paid'], done:[], closed:[]
}

/**
 * Both guided and quick bookings use this guard before committing a step.
 * @param {{step:BookingStep,resume?:BookingStep,tries?:number,mode?:string}} state
 * @param {BookingStep} next
 */
function canMoveBooking(state,next){
 const {step,resume}=state
 if(!Object.hasOwn(bookingSteps,step)||!bookingSteps[step].includes(next))return false
 if(step==='cancel'&&next!=='closed'||step==='hold')return !resume||next===resume
 if(step==='pickup'||step==='delivery')return ((state.tries??0)>=3)===(step===next)
 if(step==='request'&&next==='booked')return !state.mode
 return true
}
