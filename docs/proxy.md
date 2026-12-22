So this is what I want to implement these things in my project so your task is to implement this things for me:

Step 01 -- Admin Dashboard:

- Delivery Fee Page 
  - In the sidebar dont add a logo render the think food name instead okay remove logo and add think food name
  -  So in my Admin dashboard add one more page which name is Delivery and in this page admin can add the areas for example (Nazimabad, Block A, Block B, Block C, North Nazimabad) along with its delivery charges so the main purpose of this is to when user come to our site we can give them a popup where he can select his location and on behalf of this location we can add the delivery charges with the order
  - So for that first add DeliveryFee related prisma data table and make a related of this table if needed and after that on my Delivery page first add a heading and description and after that render a data table so in the left sight of data table render the search bar which can search the entry with its name and then on the right sight add a New Area button where user can add his new area wuth its Delivery Fee and then after that render the data table where you can render the count first, then name of the area then delivery charges and after that render the data of created this filed and then last add a 3 icon with the edit and delete, So when user can click on new delivery the dialog box can open and here admin can add the area name and the delivery charges and when it click on edit the same model opens and here user can update the area name and its fee and when it click on delete the same model open but at that time he show the cancel or delete button when click on cancel model can close and when click on delete the delivery entry can delete in the data table
  - Then after that create a server action / api (which is better) so here create 4 action, First is get all Delivery Fee data, then get single Delivery Fee data, then create new Delivery Fee, then edit Delivery Fee and delete Delivery Fee in database so implement all this logic
  - and after that link these action / apis (which you added) with my frontend and make sure that its working properly okay

- Update Setting Page and add Text Amount 
  - Then come to my setting page and here add some more things so first make a div flex and add 2 columns in this page at the left column render the betterauth Settings component and render my Name Card, My email card, my number card, Changed passoward card, link account card, and the rightt sight table first render my text card which I mention below, then my session card where you can show all my sessions and then last render the delete account card okay
  - So in the right section on the Text Card, render these things so here admin can add the percentage of text which he want to add in the time of checkout, So here we can render the Label which is add text percentage and in the input admin can select or add the percentage of text which he can charge okay, Then after that add this into my text percentage into my prisma data model and then create a write a logic for get text percentage, update text percentage and add text percentage and with this card also add the edit icon so when user click on it he can change the text percentage in the input okay
  - Then also make sure that in the left session admin can change his name, email, number, passoward and in the right sight he can able to remove and revoke his session okay so use the betterauth components for this okay

- Update Notification Component 
  - So in the noficiation bar add 3 things which is all notification, unread notification and read notification so for that if you want to add a data model you can do it and when new order or contact come from you can render this in notification but half message and which admin click on it the remaning message are show in this card and this mark as read and the mark as unread icon as remove from it okay and when admin click on mark as read noitificaiton it can only se those and when it clicn ok read it can only se the read notification okay

- Update Dashboard Page & Add Scletion Component
  - So create a skeleton component which can rendor on all my admin route so when admin come to any route for e.g dashboard or orders so jb tk loading ho rhe ho tum ne skeletion component show krna he okay and then data fetch ho jaye to data show kr dena he
  - And second mere sare ddata tables in jin jin orutes pr hn pagination add kro and ak time pr mazimum 15 rows render kro data table mn bake ke liye admin ko pagination use krna pre ga
  - On dashboard page update my dashboard cards remove this Overview card and at first render the All-time revenue card where shows the all time revenue, then a card where shows the Revenue this month, This Month / Total Orders card so here you can add a count of both this month order and total orders just like this (15 M / 66 O) and then last we have a Total products card okay
  - Then after that all of my routes where you added card please add a space between these card and data table right now its looking so saturated
  - In my cards please bigger the size of icon so its look amazing and its see properly
  - In my dashboard after that card section render a grid with 3 columns and in the first columns you can render the popular products where you can render the product image, name and price, Then in the section section you can render the Delivery Fee data so here you can render the top 6 delivery adress data with the count, area name and the dlivery fee and in the third section render the top recent login 6 users data its name, number, short adress ad total number of order okay
  - Then after that render the Today’s Orders data table okay and make sure that add proper spacing between these 3 section I dont want any saturation

- Orders Page
  - So in the order page, update the title of my filters from all to filter by status and filter by dates okay so use these title instead of all
  - So in the view order model rmeove my order/ payment status dropdown here admin just view his order okay dont make any change and in the data table row when admin click on payment status option and order status option so the dropdown is open just like the view order and admin can change the payment status and order status in the data table okay
  - One more things which I search anyhing in my order search bar it take to much time to do the search so I want you to do it fast and make sure that when I search on the customer name or adress it can give me search result as fast as he does okay

- Update Product Page
  - When I search anyhing in my product search bar it take to much time to do the search so I want you to do it fast and make sure that when I search on the product name or category it can give me search result as fast as he does okay
  - Then Update the title of my filters from all to filter by category and filter by discount okay so use these title instead of all
  - Then add a view product option in the three dots where admin can view his product all details, when it click on view product the model can open and in this model render all the product details okay so add this 
  - Then make sure that design this model profeshionally okay also update my delete models too its look very bad right now so make it profeshional okay
  - Then in my new product page remove this repharse and generate button in this page and in the categoy dropdown when admin select any category so dont add the category id show the selected category name okay
  - And in this categories dropdown give user option to search the category in the dropdown and then select it or if not avaliale he can just write a name of the category on dropdown input and add his directly so dont add a seperate input + add button give admin feature to select and add category in one dropdown okay
  - Then when user click or create product so when product is create make my button disable or render loading related things in the place of create product so admin cant hit the api at product creation time okay and do this on update product option to okay
  
- Update Users Page 
  -  In the users page add 3 card first is today added users, then second one  this total customers this months and thirds as the count of total customers okay 
  -  In the data table add a option to view customer so when admin click on it it can able so see the user details first, then its all orders id, products counts in each time order and price of the orders in this model so when admin click on it model can open and he can see this details
- Contact Page
  - Create a route name contact and here render the heading and description and then after that render a data table where you can render the count, and the name of the customer, email of the customer, number of the customer and message of the customer and status of the customer which is  UnRelied or replied and then created at date and time and then 3 action, view contact so model can open and here admin can see name, email, phone, and message and second option is mark as replied which mark this contact stauts to replied and third is delete ccontact so it can delete contact okay so when admion click on it model open and here he can cancel and delete it okay
  - For that create a database model in prisma and the add a logic of this which is get all contact, get single contact, create contact, edit contact which is mark this as read and delete contact which is delete this contact okay

So implement these thigns in my dashboard as a senior nextjs develiper and implement all these things according to my requirment and using best practices okay

Step 02 -- StoreFront:-

- Logo on Landing Page & Picup / Delivery Option 
  -  Hey remove my logo and in the place of this think.png icon first and then add a ThinkFood text and write this food text in yellow color just like my previous logo okay?
  - Then when user come to my website first show the popup where ask them about delivery and pickup so if he select delivery so show them the dropdown where render all the area which admin added in the delivery fee database and when customer select it we can add the delivery amout in the cart option according to his area when he order okay and when it select pickup we can shyow them them shop adress and location link here okay just like the reference image

- Add to Cart 
  - Hey I want that when user add prodcts into my card and leave a website for any reason so I want that when user come again in our website so these produects are still avaliable inthe cart so make sure that prodcut added in cart dident remove after reload save it somewhere so user can come again and he can se his add to card item still their okay

- Account Page: 
  -  So in my user and history page I want a seperator in my sidebar So first add a vertical seperator between the sidebar and the page content and then add a horizontal seperator after that back to home button and after that orimage.pngder history route and change the title of back to home to back with arrow just okay
  - Then in the account page render the heading with description and after that render the better auth ui components  
  - Then in my Account page render the betterauth ui Settings component and here I want Name, Email, Passoward, LinkAccount, Active sessions and delete account component here and make sure that user can change his name, email, pass and sesion and delete and link or unlink account okay

- History Page: 
  -  Then in my history page render the orders card and in this orders cards render the orders products images first, then add a product id, then product status, then product placed date and time, total items count and the adress and on the right sight render the total price in rupees and arrow so when user click on it he can redirect on the single product page okay
  - Then in the single product page first render the back to order link, after that render the order number, then order status, and the order placed date and time and after that add a seperator, and then after that render the card with black background and inside this render my order status here with icon and along with add a progress bar so user can see the progress in this order and after this card render the products details, and delivery adress, and then add a order status history and payment summary and for that use a bento grid and inside this render all thee things as same as my reference images okay

- Contact Page - Contact Form 
  - Then linked the create contact logic with this form and make sure make sure that when user click on send message the button is disable or show loading which creating contact and after that we show them a notification with toast or sonner with success message okay 

- Landing Page - Products Tabs 
  - Now update my product schema and add a popular item field with boolean and in the product page when user create or update product mention here to check the product if popular so check it true by default its false okay and this is default field okay
  - Then in my popular product render just those product which is popular items okay & in my product details module add some space between the product description and the special instruction section okay so its looks profeshional okay
  - Then inside the public/categories folder I add all the categories banners so at the place of specific category render this specific category banner okay
  - And change the product card so for the popular product use the current product card where we can render the image in background okay but for categories card we render the white background cards just like my provided reference image and in this card on left signt we can render the product image, and after that product title, description price and + icon which can open the product details models as same as my reference image okay

Now go a head and first analyziz all my images and references and my code and also my requoirment and then create a end to end implementation plan for this like a senior nextjs developer for and to implement all these things according to my requirment and refernece images and please dont make any mistake